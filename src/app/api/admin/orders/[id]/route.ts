import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import { orderStatusUpdateSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse, user, admin } = await requireAdminUser();
  if (errorResponse || !admin || !user) return errorResponse!;

  const { id } = await params;
  const body = await request.json();
  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid order update" },
      { status: 400 }
    );
  }

  const { status, courier_company, tracking_id, shipping_notes, notes, payment_status } =
    parsed.data;

  const updateFields: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (courier_company !== undefined) updateFields.courier_company = courier_company;
  if (tracking_id !== undefined) updateFields.tracking_id = tracking_id;
  if (shipping_notes !== undefined) updateFields.shipping_notes = shipping_notes;
  if (payment_status !== undefined) updateFields.payment_status = payment_status;
  if (status === "Refunded") updateFields.payment_status = "refunded";

  const { data: order, error } = await admin
    .from("orders")
    .update(updateFields)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: error?.message || "Order not found" },
      { status: 404 }
    );
  }

  await admin.from("order_status_history").insert({
    order_id: id,
    status,
    notes:
      notes ||
      (tracking_id
        ? `Updated to ${status}. Courier: ${courier_company || "Assigned"} (${tracking_id}).`
        : `Order status updated to ${status} by shop owner.`),
    changed_by: user.id,
  });

  return NextResponse.json({ order });
}
