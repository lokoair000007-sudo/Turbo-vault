import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Truck } from "lucide-react";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { formatInr } from "@/lib/pricing";
import { OrderStatusBadge, OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import type { OrderItem, OrderStatus, OrderStatusHistoryEntry } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseServerConfigured()) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/account/orders/${id}`);
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select("*, order_items(*), order_status_history(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !order) {
    notFound();
  }

  const items = (order.order_items || []) as OrderItem[];
  const history = [...((order.order_status_history || []) as OrderStatusHistoryEntry[])].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303036] pb-5">
        <div>
          <Link
            href="/account/orders"
            className="text-xs font-semibold text-[#A1A1AA] hover:text-white"
          >
            ← All Orders
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
              Order {order.order_number}
            </h1>
            <OrderStatusBadge status={order.status as OrderStatus} />
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Placed on{" "}
            {new Date(order.created_at).toLocaleString("en-IN", {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-[#A1A1AA]">Total Paid</p>
          <p className="text-2xl font-extrabold tabular-nums text-white">
            {formatInr(order.total_inr)}
          </p>
        </div>
      </div>

      {/* Courier Tracking Card */}
      {(order.courier_company || order.tracking_id) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-5 text-xs">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-sky-400" />
            <div>
              <p className="font-bold text-white">
                Courier: {order.courier_company || "Assigned"}
              </p>
              <p className="text-sky-200">
                Tracking ID: <strong>{order.tracking_id || "Pending"}</strong>
              </p>
            </div>
          </div>
          {order.shipping_notes && (
            <p className="text-zinc-300">{order.shipping_notes}</p>
          )}
        </div>
      )}

      {/* Visual Delivery Timeline */}
      <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6">
        <h2 className="mb-5 font-display text-xl font-bold uppercase tracking-wide text-white">
          Shipment Progress
        </h2>
        <OrderTimeline
          currentStatus={order.status as OrderStatus}
          history={history}
        />
      </div>

      {/* Items & Shipping Info */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 md:col-span-7">
          <h2 className="mb-4 font-display text-lg font-bold uppercase text-white">
            Items Ordered
          </h2>
          <div className="divide-y divide-[#303036]">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#09090B]">
                  <Image
                    src={item.product_image || "/images/products/charger-70.jpg"}
                    alt={item.product_name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 text-xs">
                  <p className="font-bold text-white">{item.product_name}</p>
                  <p className="text-[#A1A1AA]">
                    SKU: {item.product_sku} · Qty {item.quantity} ×{" "}
                    {formatInr(item.unit_price_inr)}
                  </p>
                </div>
                <p className="text-sm font-bold tabular-nums text-white">
                  {formatInr(item.line_total_inr)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#303036] bg-[#141418] p-6 md:col-span-5 text-xs">
          <h2 className="font-display text-lg font-bold uppercase text-white">
            Delivery & Summary
          </h2>
          <div className="space-y-1 text-zinc-300">
            <p className="font-bold text-white">{order.shipping_address?.full_name}</p>
            <p>{order.shipping_address?.line1}</p>
            {order.shipping_address?.line2 && <p>{order.shipping_address.line2}</p>}
            <p>
              {order.shipping_address?.city}, {order.shipping_address?.state} -{" "}
              {order.shipping_address?.pin_code}
            </p>
            <p className="text-[#A1A1AA]">{order.shipping_address?.phone}</p>
          </div>

          <div className="space-y-1.5 border-t border-[#303036] pt-3">
            <div className="flex justify-between text-[#A1A1AA]">
              <span>Subtotal</span>
              <span>{formatInr(order.subtotal_inr)}</span>
            </div>
            {order.discount_inr > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Coupon Discount</span>
                <span>-{formatInr(order.discount_inr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#A1A1AA]">
              <span>Shipping</span>
              <span>
                {order.shipping_inr === 0 ? "FREE" : formatInr(order.shipping_inr)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#303036] pt-2 text-sm font-extrabold text-white">
              <span>Total</span>
              <span>{formatInr(order.total_inr)}</span>
            </div>
          </div>
        </div>
      </div>

      <OrderActionsClient
        orderId={order.id}
        status={order.status as OrderStatus}
        items={items}
      />
    </div>
  );
}
