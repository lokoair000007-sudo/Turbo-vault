import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const body = await request.json();
  const code = String(body.code || "")
    .trim()
    .toUpperCase();

  if (!code) {
    return NextResponse.json({ error: "Coupon code is required" }, { status: 400 });
  }

  const { data, error } = await admin
    .from("coupons")
    .insert({
      code,
      description: String(body.description || ""),
      discount_type: body.discount_type === "flat" ? "flat" : "percent",
      discount_value: Math.max(1, Number(body.discount_value || 10)),
      min_order_inr: Math.max(0, Number(body.min_order_inr || 0)),
      max_discount_inr: body.max_discount_inr ? Number(body.max_discount_inr) : null,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ coupon: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await admin.from("coupons").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ deleted: true });
}
