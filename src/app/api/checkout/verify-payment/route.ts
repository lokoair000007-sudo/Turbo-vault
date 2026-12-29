import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Server not configured" }, { status: 503 });
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload" },
        { status: 400 }
      );
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    const admin = createAdminSupabaseClient();

    // Load order & ensure ownership
    const { data: order, error: orderErr } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (orderErr || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Duplicate payment protection
    if (order.payment_status === "paid") {
      return NextResponse.json({
        verified: true,
        orderId: order.id,
        orderNumber: order.order_number,
        alreadyProcessed: true,
      });
    }

    if (order.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Razorpay order mismatch." },
        { status: 400 }
      );
    }

    // Verify HMAC SHA256 signature
    const valid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!valid) {
      await admin
        .from("orders")
        .update({ payment_status: "failed", status: "Payment Failed" })
        .eq("id", order.id);

      await admin.from("order_status_history").insert({
        order_id: order.id,
        status: "Payment Failed",
        notes: "Razorpay signature verification failed.",
      });

      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // Check duplicate payment ID across orders
    const { data: existingPayment } = await admin
      .from("payments")
      .select("id")
      .eq("razorpay_payment_id", razorpay_payment_id)
      .maybeSingle();

    if (existingPayment) {
      return NextResponse.json({
        verified: true,
        orderId: order.id,
        orderNumber: order.order_number,
        alreadyProcessed: true,
      });
    }

    // Atomically commit reserved inventory to permanent stock deduction
    const { data: committed } = await admin.rpc("commit_order_inventory", {
      p_order_id: order.id,
    });

    if (!committed) {
      await admin
        .from("orders")
        .update({
          payment_status: "refund_requested",
          status: "Refund Requested",
        })
        .eq("id", order.id);

      await admin.from("order_status_history").insert({
        order_id: order.id,
        status: "Refund Requested",
        notes:
          "Inventory reservation expired or exhausted before capture completed; flagged for refund.",
      });

      return NextResponse.json(
        {
          error:
            "Inventory ran out before payment verification completed. Order flagged for refund.",
        },
        { status: 409 }
      );
    }

    // Increment coupon usage if applied
    if (order.coupon_code) {
      const { data: couponRow } = await admin
        .from("coupons")
        .select("id, used_count")
        .eq("code", order.coupon_code)
        .single();
      if (couponRow) {
        await admin
          .from("coupons")
          .update({ used_count: (couponRow.used_count || 0) + 1 })
          .eq("id", couponRow.id);
      }
    }

    // Update payment record
    await admin
      .from("payments")
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: "captured",
      })
      .eq("order_id", order.id)
      .eq("razorpay_order_id", razorpay_order_id);

    // Update order status
    await admin
      .from("orders")
      .update({
        payment_status: "paid",
        status: "Payment Confirmed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    await admin.from("order_status_history").insert({
      order_id: order.id,
      status: "Payment Confirmed",
      notes: `Payment verified via Razorpay (${razorpay_payment_id}).`,
      changed_by: user.id,
    });

    // Clear server-synced cart
    const { data: userCart } = await admin
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (userCart) {
      await admin.from("cart_items").delete().eq("cart_id", userCart.id);
    }

    return NextResponse.json({
      verified: true,
      orderId: order.id,
      orderNumber: order.order_number,
    });
  } catch (err) {
    console.error("verify-payment error:", err);
    return NextResponse.json(
      { error: "Failed to verify Razorpay payment." },
      { status: 500 }
    );
  }
}
