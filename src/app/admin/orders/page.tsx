import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  const orders = (data || []).map((row) => ({
    ...row,
    items: row.order_items || [],
  })) as Order[];

  return <AdminOrdersClient initialOrders={orders} />;
}
