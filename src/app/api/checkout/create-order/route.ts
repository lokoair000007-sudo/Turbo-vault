import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import {
  calculateOrderTotals,
  getDiscountedPriceInr,
} from "@/lib/pricing";
import { createOrderSchema } from "@/lib/validators";
import { DEFAULT_STORE_SETTINGS } from "@/data/sample-catalog";
import type { Coupon, StoreSettings } from "@/types/database";

export async function POST(request: Request) {
  try {
    if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase credentials (including SUPABASE_SERVICE_ROLE_KEY) must be configured in .env.local to process real orders.",
        },
        { status: 503 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay Test Mode keys (NEXT_PUBLIC_RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in .env.local.",
        },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before completing checkout." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const { items, shippingAddress, couponCode, saveAddress } = parsed.data;
    const admin = createAdminSupabaseClient();

    // Fetch live authoritative products from database (never trust frontend prices)
    const productIds = items.map((i) => i.productId);
    const { data: dbProducts, error: prodError } = await admin
      .from("products")
      .select("*, product_images(*)")
      .in("id", productIds)
      .eq("is_active", true);

    if (prodError || !dbProducts || dbProducts.length !== items.length) {
      return NextResponse.json(
        { error: "One or more products in your cart are unavailable." },
        { status: 400 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id as string, p]));

    const lineSpecs: {
      productId: string;
      name: string;
      brand: string;
      sku: string;
      scale: string;
      condition: string;
      image: string;
      priceInr: number;
      discountPercent: number;
      unitPriceInr: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        return NextResponse.json(
          { error: "Selected product could not be verified." },
          { status: 400 }
        );
      }
      if (prod.stock_qty < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${prod.name}. Only ${prod.stock_qty} remaining.`,
          },
          { status: 409 }
        );
      }

      const imgs = Array.isArray(prod.product_images) ? prod.product_images : [];
      const primaryImg =
        imgs.find((im: { is_primary?: boolean }) => im.is_primary)?.url ||
        imgs[0]?.url ||
        "/images/products/charger-70.jpg";

      const unitPriceInr = getDiscountedPriceInr(
        Number(prod.price_inr),
        Number(prod.discount_percent || 0)
      );

      lineSpecs.push({
        productId: prod.id,
        name: prod.name,
        brand: String(prod.brand || "Hot Wheels"),
        sku: prod.sku,
        scale: String(prod.scale || "1:64"),
        condition: String(prod.condition || "Mint / Factory Sealed Card"),
        image: primaryImg,
        priceInr: Number(prod.price_inr),
        discountPercent: Number(prod.discount_percent || 0),
        unitPriceInr,
        quantity: item.quantity,
      });
    }

    // Authoritative store settings
    const { data: settingsRow } = await admin
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();
    const settings: StoreSettings = settingsRow
      ? { ...DEFAULT_STORE_SETTINGS, ...settingsRow }
      : DEFAULT_STORE_SETTINGS;

    // Authoritative coupon check
    let appliedCoupon: Coupon | null = null;
    if (couponCode && couponCode.trim()) {
      const { data: couponRow } = await admin
        .from("coupons")
        .select("*")
        .eq("code", couponCode.trim().toUpperCase())
        .eq("is_active", true)
        .single();
      appliedCoupon = (couponRow as Coupon) ?? null;
    }

    const totals = calculateOrderTotals(lineSpecs, settings, appliedCoupon);
    if (totals.totalInr <= 0) {
      return NextResponse.json(
        { error: "Calculated order total must be greater than ₹0." },
        { status: 400 }
      );
    }

    // Save delivery address if requested
    if (saveAddress) {
      await admin.from("addresses").insert({
        user_id: user.id,
        label: shippingAddress.label || "Home",
        full_name: shippingAddress.full_name,
        phone: shippingAddress.phone,
        email: shippingAddress.email,
        line1: shippingAddress.line1,
        line2: shippingAddress.line2 || "",
        city: shippingAddress.city,
        state: shippingAddress.state,
        pin_code: shippingAddress.pin_code,
        country: shippingAddress.country || "India",
      });
    }

    const orderNumber = `TV-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    // Create Razorpay Order on server (amount in paise)
    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: totals.totalInr * 100,
      currency: "INR",
      receipt: orderNumber,
      notes: {
        user_id: user.id,
        order_number: orderNumber,
      },
    });

    // Persist Order
    const { data: orderRow, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        status: "Order Placed",
        payment_status: "pending",
        subtotal_inr: totals.subtotalInr,
        discount_inr: totals.discountInr,
        shipping_inr: totals.shippingInr,
        total_inr: totals.totalInr,
        coupon_code: appliedCoupon && totals.discountInr > 0 ? appliedCoupon.code : null,
        shipping_address: shippingAddress,
        razorpay_order_id: rzpOrder.id,
      })
      .select("*")
      .single();

    if (orderError || !orderRow) {
      return NextResponse.json(
        { error: orderError?.message || "Failed to create order" },
        { status: 500 }
      );
    }

    await admin.from("order_items").insert(
      lineSpecs.map((spec) => ({
        order_id: orderRow.id,
        product_id: spec.productId,
        product_name: spec.name,
        product_brand: spec.brand,
        product_sku: spec.sku,
        product_scale: spec.scale,
        product_condition: spec.condition,
        product_image: spec.image,
        product_mrp_inr: spec.priceInr,
        discount_percent: spec.discountPercent,
        unit_price_inr: spec.unitPriceInr,
        quantity: spec.quantity,
        line_total_inr: spec.unitPriceInr * spec.quantity,
      }))
    );

    // Reserve inventory transactionally for 15 minutes
    for (const spec of lineSpecs) {
      const { data: reserved } = await admin.rpc("reserve_order_inventory", {
        p_order_id: orderRow.id,
        p_product_id: spec.productId,
        p_qty: spec.quantity,
      });
      if (!reserved) {
        await admin
          .from("orders")
          .update({ status: "Cancelled", payment_status: "failed" })
          .eq("id", orderRow.id);
        return NextResponse.json(
          { error: `Insufficient available stock for ${spec.name}.` },
          { status: 409 }
        );
      }
    }

    await admin.from("payments").insert({
      order_id: orderRow.id,
      razorpay_order_id: rzpOrder.id,
      amount_inr: totals.totalInr,
      currency: "INR",
      status: "created",
    });

    await admin.from("order_status_history").insert({
      order_id: orderRow.id,
      status: "Order Placed",
      notes: "Order initialized and awaiting Razorpay payment confirmation.",
      changed_by: user.id,
    });

    return NextResponse.json({
      orderId: orderRow.id,
      orderNumber: orderRow.order_number,
      razorpayOrderId: rzpOrder.id,
      amountPaise: totals.totalInr * 100,
      amountInr: totals.totalInr,
      currency: "INR",
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("create-order error:", err);
    return NextResponse.json(
      { error: "Unable to initiate Razorpay checkout order." },
      { status: 500 }
    );
  }
}
