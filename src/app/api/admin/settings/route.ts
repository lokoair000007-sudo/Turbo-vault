import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";

export async function PUT(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const body = await request.json();

  const { data: existing } = await admin
    .from("store_settings")
    .select("policies")
    .eq("id", 1)
    .single();

  const mergedPolicies = {
    ...((existing?.policies as Record<string, string> | null) || {}),
    ...(body.policies || {}),
  };

  const { data, error } = await admin
    .from("store_settings")
    .upsert({
      id: 1,
      store_name: String(body.store_name || "Turbo Vault"),
      tagline: String(body.tagline || "Drive Your Passion"),
      support_email: String(body.support_email || "support@turbovault.in"),
      support_phone: String(body.support_phone || ""),
      store_address: String(body.store_address || ""),
      shipping_charge_inr: Math.max(0, Number(body.shipping_charge_inr || 0)),
      free_shipping_threshold_inr: Math.max(
        0,
        Number(body.free_shipping_threshold_inr || 0)
      ),
      policies: mergedPolicies,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ settings: data });
}
