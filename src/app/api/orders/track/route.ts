import { NextResponse } from "next/server";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();

  if (!orderNumber) {
    return NextResponse.json({ error: "Enter an Order Number." }, { status: 400 });
  }

  if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase to look up live orders." },
      { status: 503 }
    );
  }

  const admin = createAdminSupabaseClient();
  const { data: order, error } = await admin
    .from("orders")
    .select(
      "order_number, status, courier_company, tracking_id, shipping_notes, created_at, order_status_history(*)"
    )
    .eq("order_number", orderNumber)
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: `No order found matching ${orderNumber}.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      order_number: order.order_number,
      status: order.status,
      courier_company: order.courier_company,
      tracking_id: order.tracking_id,
      shipping_notes: order.shipping_notes,
      created_at: order.created_at,
      history: [...(order.order_status_history || [])].sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ),
    },
  });
}

export async function POST() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
