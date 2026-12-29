import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (body.action !== "cancel") {
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!["Order Placed", "Payment Confirmed", "Processing"].includes(order.status)) {
    return NextResponse.json(
      { error: "Orders already packed or shipped cannot be self-cancelled." },
      { status: 400 }
    );
  }

  const nextStatus =
    order.payment_status === "paid" ? "Refund Requested" : "Cancelled";
  const nextPaymentStatus =
    order.payment_status === "paid" ? "refund_requested" : order.payment_status;

  await admin
    .from("orders")
    .update({
      status: nextStatus,
      payment_status: nextPaymentStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", order.id);

  await admin.from("order_status_history").insert({
    order_id: order.id,
    status: nextStatus,
    notes:
      order.payment_status === "paid"
        ? "Customer requested cancellation & refund prior to packing."
        : "Order cancelled by customer prior to payment.",
    changed_by: user.id,
  });

  return NextResponse.json({
    status: nextStatus,
    message:
      order.payment_status === "paid"
        ? "Cancellation & refund request submitted to the shop owner."
        : "Order cancelled.",
  });
}
