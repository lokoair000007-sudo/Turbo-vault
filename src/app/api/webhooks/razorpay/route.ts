import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Not configured" }, { status: 503 });
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const admin = createAdminSupabaseClient();
    const eventType = event.event as string;
    const eventId =
      request.headers.get("x-razorpay-event-id") ||
      `${eventType}:${event.created_at || ""}:${
        event.payload?.payment?.entity?.id || event.payload?.refund?.entity?.id || ""
      }`;

    // Idempotency guard: skip duplicate webhook deliveries
    const { data: existingEvent } = await admin
      .from("webhook_events")
      .select("event_id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existingEvent) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await admin.from("webhook_events").insert({
      event_id: eventId,
      event_type: eventType,
      payload: event,
    });

    if (eventType === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id as string | undefined;
      const rzpPaymentId = paymentEntity?.id as string | undefined;
      const method = paymentEntity?.method as string | undefined;

      if (rzpOrderId && rzpPaymentId) {
        const { data: order } = await admin
          .from("orders")
          .select("id, payment_status")
          .eq("razorpay_order_id", rzpOrderId)
          .maybeSingle();

        if (order && order.payment_status !== "paid") {
          await admin.rpc("commit_order_inventory", { p_order_id: order.id });

          await admin
            .from("payments")
            .update({
              razorpay_payment_id: rzpPaymentId,
              method: method || "",
              status: "captured",
              raw_payload: event,
            })
            .eq("order_id", order.id);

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
            notes: `Webhook confirmed Razorpay capture (${rzpPaymentId}).`,
          });
        }
      }
    } else if (eventType === "payment.failed") {
      const paymentEntity = event.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id as string | undefined;
      if (rzpOrderId) {
        const { data: order } = await admin
          .from("orders")
          .select("id, payment_status")
          .eq("razorpay_order_id", rzpOrderId)
          .maybeSingle();

        if (order && order.payment_status === "pending") {
          await admin
            .from("payments")
            .update({ status: "failed", raw_payload: event })
            .eq("order_id", order.id);

          await admin
            .from("orders")
            .update({
              payment_status: "failed",
              status: "Payment Failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", order.id);

          await admin.from("order_status_history").insert({
            order_id: order.id,
            status: "Payment Failed",
            notes:
              paymentEntity?.error_description ||
              "Razorpay reported a failed payment attempt.",
          });
        }
      }
    } else if (eventType === "refund.processed") {
      const refundEntity = event.payload?.refund?.entity;
      const rzpPaymentId = refundEntity?.payment_id as string | undefined;
      if (rzpPaymentId) {
        const { data: payment } = await admin
          .from("payments")
          .select("id, order_id")
          .eq("razorpay_payment_id", rzpPaymentId)
          .maybeSingle();

        if (payment) {
          await admin
            .from("payments")
            .update({
              status: "refunded",
              refund_id: refundEntity.id,
              refund_amount_inr: Math.round((refundEntity.amount || 0) / 100),
              raw_payload: event,
            })
            .eq("id", payment.id);

          await admin
            .from("orders")
            .update({
              payment_status: "refunded",
              status: "Refunded",
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.order_id);

          await admin.from("order_status_history").insert({
            order_id: payment.order_id,
            status: "Refunded",
            notes: `Razorpay refund processed (${refundEntity.id}).`,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
