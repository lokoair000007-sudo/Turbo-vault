import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { formatInr } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderTimeline";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  if (!isSupabaseServerConfigured()) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Order History
        </h1>
        <p className="mt-2 text-xs text-[#A1A1AA]">
          Connect Supabase in <code>.env.local</code> to view persisted customer orders.
        </p>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/account/orders");
  }

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (data || []).map((row) => ({
    ...row,
    items: row.order_items || [],
  })) as Order[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between border-b border-[#303036] pb-5">
        <div className="flex items-center gap-3">
          <span className="racing-slash" />
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
            My Orders
          </h1>
        </div>
        <Link href="/account" className="text-xs font-semibold text-[#A1A1AA] hover:text-white">
          ← Back to Account
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#A1A1AA]" />
          <p className="mt-3 text-base font-bold text-white">No orders placed yet</p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Once you complete a Razorpay checkout, your order and tracking timeline will appear here.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
          >
            Start Collecting
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-[#303036] bg-[#141418] p-5 transition-colors hover:border-[#E51C23]/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303036] pb-3.5">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-[#A1A1AA]">Order ID: </span>
                    <strong className="text-white">{order.order_number}</strong>
                  </div>
                  <div className="text-[#A1A1AA]">
                    {new Date(order.created_at).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                    })}
                  </div>
                  <span className="rounded bg-[#19191F] px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-300">
                    Payment: {order.payment_status}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-sm font-extrabold tabular-nums text-white">
                    {formatInr(order.total_inr)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {(order.items || []).slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 rounded-lg border border-[#303036] bg-[#19191F] p-2 pr-3 shrink-0"
                    >
                      <div className="relative h-12 w-12 overflow-hidden rounded bg-[#09090B]">
                        <Image
                          src={item.product_image || "/images/products/charger-70.jpg"}
                          alt={item.product_name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="text-xs">
                        <p className="max-w-[140px] truncate font-semibold text-white">
                          {item.product_name}
                        </p>
                        <p className="text-[11px] text-[#A1A1AA]">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/account/orders/${order.id}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#E51C23] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
                >
                  Track & Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
