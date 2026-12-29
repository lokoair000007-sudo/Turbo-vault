import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { createAdminSupabaseClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { calculateCouponDiscount } from "@/lib/pricing";
import { SAMPLE_COUPONS } from "@/data/sample-catalog";
import type { Coupon } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || "")
      .trim()
      .toUpperCase();
    const subtotalInr = Number(body.subtotalInr || 0);

    if (!code) {
      return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });
    }

    let coupon: Coupon | null = null;

    if (isSupabaseServerConfigured() && isServiceRoleConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data } = await admin
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .single();
      coupon = (data as Coupon) ?? null;
    } else if (isSupabaseServerConfigured()) {
      const supabase = await createServerSupabaseClient();
      const { data } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .single();
      coupon = (data as Coupon) ?? null;
    } else {
      coupon = SAMPLE_COUPONS.find((c) => c.code === code) ?? null;
    }

    if (!coupon) {
      return NextResponse.json({ error: "Coupon code not found or inactive." }, { status: 404 });
    }

    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
    }

    if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
      return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
    }

    if (subtotalInr < coupon.min_order_inr) {
      return NextResponse.json(
        { error: `Minimum order of ₹${coupon.min_order_inr} required for ${coupon.code}.` },
        { status: 400 }
      );
    }

    const discountInr = calculateCouponDiscount(subtotalInr, coupon);
    return NextResponse.json({
      code: coupon.code,
      discountInr,
      description: coupon.description,
    });
  } catch {
    return NextResponse.json({ error: "Unable to validate coupon" }, { status: 400 });
  }
}
