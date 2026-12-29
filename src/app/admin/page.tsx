import Link from "next/link";
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  Users,
} from "lucide-react";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatInr } from "@/lib/pricing";
import { SalesChart, type MonthlyRevenuePoint } from "@/components/admin/SalesChart";
import { OrderStatusBadge } from "@/components/orders/OrderTimeline";
import type { OrderStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const admin = createAdminSupabaseClient();

  const [
    { data: orders },
    { data: products },
    { count: customerCount },
  ] = await Promise.all([
    admin.from("orders").select("*").order("created_at", { ascending: false }),
    admin.from("products").select("id, name, sku, stock_qty, price_inr"),
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "customer"),
  ]);

  const allOrders = orders || [];
  const allProducts = products || [];

  const paidOrders = allOrders.filter((o) => o.payment_status === "paid");
  const totalRevenue = paidOrders.reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const pendingOrders = allOrders.filter(
    (o) => !["Delivered", "Cancelled", "Refunded", "Payment Failed"].includes(o.status)
  ).length;
  const completedOrders = allOrders.filter((o) => o.status === "Delivered").length;
  const lowStockProducts = allProducts.filter((p) => Number(p.stock_qty) <= 5);

  // Aggregate monthly revenue
  const monthBuckets = new Map<string, MonthlyRevenuePoint>();
  for (const o of paidOrders) {
    const label = new Date(o.created_at).toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    const prev = monthBuckets.get(label) || { month: label, revenue: 0, orders: 0 };
    prev.revenue += Number(o.total_inr || 0);
    prev.orders += 1;
    monthBuckets.set(label, prev);
  }
  const chartData = Array.from(monthBuckets.values()).reverse();

  const statCards = [
    {
      label: "Total Revenue",
      value: formatInr(totalRevenue),
      icon: IndianRupee,
      accent: "text-emerald-400",
    },
    {
      label: "Total Orders",
      value: String(allOrders.length),
      icon: Package,
      accent: "text-white",
    },
    {
      label: "Pending Fulfilment",
      value: String(pendingOrders),
      icon: Clock,
      accent: "text-amber-400",
    },
    {
      label: "Delivered",
      value: String(completedOrders),
      icon: CheckCircle2,
      accent: "text-emerald-400",
    },
    {
      label: "Active Listings",
      value: String(allProducts.length),
      icon: Car,
      accent: "text-sky-400",
    },
    {
      label: "Customers",
      value: String(customerCount || 0),
      icon: Users,
      accent: "text-white",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303036] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
            Shop Owner Dashboard
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Single-owner store analytics, inventory health, and recent Razorpay transactions.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="rounded-lg bg-[#E51C23] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
        >
          + Add Collectible
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#303036] bg-[#141418] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#A1A1AA]">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-2 text-xl font-extrabold tabular-nums text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Chart */}
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-8">
          <h2 className="mb-4 font-display text-lg font-bold uppercase text-white">
            Monthly Revenue (INR)
          </h2>
          <SalesChart data={chartData} />
        </div>

        {/* Low Stock Alert */}
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Low Stock ({lowStockProducts.length})
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#E51C23] hover:underline"
            >
              Manage
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-[#A1A1AA]">All collectibles are well-stocked.</p>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-[#303036] bg-[#19191F] px-3 py-2 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-semibold text-white">{p.name}</p>
                    <p className="text-[10px] text-[#A1A1AA]">{p.sku}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-bold ${
                      p.stock_qty === 0
                        ? "bg-red-500/20 text-red-400"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {p.stock_qty} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold uppercase text-white">
            Recent Orders & Transactions
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-[#E51C23] hover:underline"
          >
            View All Orders →
          </Link>
        </div>

        {allOrders.length === 0 ? (
          <p className="text-xs text-[#A1A1AA]">No customer orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#303036] text-[#A1A1AA]">
                  <th className="py-2.5 pr-4">Order</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Payment</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303036]/60">
                {allOrders.slice(0, 8).map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-bold text-white">
                      {order.order_number}
                    </td>
                    <td className="py-3 pr-4 text-zinc-300">
                      {order.shipping_address?.full_name || "Customer"}
                    </td>
                    <td className="py-3 pr-4 uppercase text-[#A1A1AA]">
                      {order.payment_status}
                    </td>
                    <td className="py-3 pr-4">
                      <OrderStatusBadge status={order.status as OrderStatus} />
                    </td>
                    <td className="py-3 text-right font-bold tabular-nums text-white">
                      {formatInr(order.total_inr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
