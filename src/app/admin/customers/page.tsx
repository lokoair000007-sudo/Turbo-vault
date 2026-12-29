import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatInr } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const admin = createAdminSupabaseClient();

  const [{ data: profiles }, { data: orders }] = await Promise.all([
    admin
      .from("profiles")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false }),
    admin.from("orders").select("user_id, total_inr, payment_status"),
  ]);

  const statsMap = new Map<string, { count: number; spend: number }>();
  for (const o of orders || []) {
    const prev = statsMap.get(o.user_id) || { count: 0, spend: 0 };
    prev.count += 1;
    if (o.payment_status === "paid") {
      prev.spend += Number(o.total_inr || 0);
    }
    statsMap.set(o.user_id, prev);
  }

  const customers = profiles || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#303036] pb-5">
        <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
          Customers ({customers.length})
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Collector directory with verified order history and fulfilment contact info.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#303036] bg-[#141418]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#303036] text-[#A1A1AA]">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Orders</th>
              <th className="p-4 text-right">Total Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#303036]/60">
            {customers.map((c) => {
              const st = statsMap.get(c.id) || { count: 0, spend: 0 };
              return (
                <tr key={c.id}>
                  <td className="p-4 font-bold text-white">
                    {c.full_name || "Collector"}
                  </td>
                  <td className="p-4 text-zinc-300">{c.email}</td>
                  <td className="p-4 text-[#A1A1AA]">{c.phone || "—"}</td>
                  <td className="p-4 font-semibold text-white">{st.count}</td>
                  <td className="p-4 text-right font-bold tabular-nums text-white">
                    {formatInr(st.spend)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
