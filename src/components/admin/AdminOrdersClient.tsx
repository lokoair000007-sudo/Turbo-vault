"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Truck, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatInr } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderTimeline";
import type { Order, OrderStatus } from "@/types/database";

const ALL_STATUSES: OrderStatus[] = [
  "Order Placed",
  "Payment Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Payment Failed",
  "Cancelled",
  "Refund Requested",
  "Refunded",
];

export function AdminOrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter();
  const { showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [newStatus, setNewStatus] = useState<OrderStatus>("Processing");
  const [courier, setCourier] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [shippingNotes, setShippingNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchOrder = o.order_number.toLowerCase().includes(q);
        const matchName = (o.shipping_address?.full_name || "")
          .toLowerCase()
          .includes(q);
        const matchEmail = (o.shipping_address?.email || "")
          .toLowerCase()
          .includes(q);
        return matchOrder || matchName || matchEmail;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setCourier(order.courier_company || "");
    setTrackingId(order.tracking_id || "");
    setShippingNotes(order.shipping_notes || "");
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          courier_company: courier,
          tracking_id: trackingId,
          shipping_notes: shippingNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Update Failed", data.error || "Could not update order.", "error");
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? {
                ...o,
                status: newStatus,
                courier_company: courier,
                tracking_id: trackingId,
                shipping_notes: shippingNotes,
              }
            : o
        )
      );
      showToast("Order Updated", `${selectedOrder.order_number} → ${newStatus}`, "success");
      setSelectedOrder(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303036] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
            Orders & Fulfilment
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Update order stages, add courier tracking IDs, and manage refunds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order # or customer..."
              className="rounded-lg border border-[#303036] bg-[#141418] py-2 pl-8 pr-3 text-xs text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#303036] bg-[#141418]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#303036] text-[#A1A1AA]">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer & City</th>
              <th className="p-4">Items</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Total</th>
              <th className="p-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#303036]/60">
            {filtered.map((order) => (
              <tr key={order.id}>
                <td className="p-4 font-bold text-white">{order.order_number}</td>
                <td className="p-4">
                  <p className="font-semibold text-white">
                    {order.shipping_address?.full_name}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {order.shipping_address?.city}, {order.shipping_address?.state}
                  </p>
                </td>
                <td className="p-4 text-zinc-300">
                  {(order.items || []).length} item(s)
                </td>
                <td className="p-4 uppercase text-[#A1A1AA]">
                  {order.payment_status}
                </td>
                <td className="p-4">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="p-4 text-right font-bold tabular-nums text-white">
                  {formatInr(order.total_inr)}
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => openOrderModal(order)}
                    className="rounded-lg border border-[#303036] bg-[#19191F] px-3 py-1.5 text-[11px] font-bold text-white hover:border-[#E51C23] cursor-pointer"
                  >
                    Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Manage Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          />
          <form
            onSubmit={handleUpdateOrder}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#303036] pb-3">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Manage {selectedOrder.order_number}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-[#303036] bg-[#09090B] p-4 space-y-1">
              <p className="font-bold text-white">
                {selectedOrder.shipping_address?.full_name} ·{" "}
                {selectedOrder.shipping_address?.phone}
              </p>
              <p className="text-zinc-300">
                {selectedOrder.shipping_address?.line1},{" "}
                {selectedOrder.shipping_address?.city},{" "}
                {selectedOrder.shipping_address?.state} -{" "}
                {selectedOrder.shipping_address?.pin_code}
              </p>
              <div className="pt-2 space-y-1 border-t border-[#303036]/60 mt-2">
                {(selectedOrder.items || []).map((i) => (
                  <p key={i.id} className="text-zinc-300">
                    {i.quantity}× {i.product_name} ({i.product_sku}) —{" "}
                    {formatInr(i.line_total_inr)}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <label className="font-semibold text-zinc-300">Order Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1 font-semibold text-zinc-300">
                  <Truck className="h-3.5 w-3.5 text-[#E51C23]" />
                  Courier Company
                </label>
                <input
                  type="text"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  placeholder="BlueDart / Delhivery"
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-zinc-300">Tracking ID</label>
                <input
                  type="text"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="AWB123456789"
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-zinc-300">Shipping / Status Notes</label>
              <textarea
                rows={2}
                value={shippingNotes}
                onChange={(e) => setShippingNotes(e.target.value)}
                placeholder="Dispatched in crush-proof collector box..."
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg border border-[#303036] px-4 py-2 font-semibold text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#E51C23] px-5 py-2 font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
              >
                {saving ? "Updating..." : "Save Order Update"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
