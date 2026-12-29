"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Truck } from "lucide-react";
import { OrderStatusBadge, OrderTimeline } from "@/components/orders/OrderTimeline";
import type { OrderStatus, OrderStatusHistoryEntry } from "@/types/database";

interface TrackResult {
  order_number: string;
  status: OrderStatus;
  courier_company: string | null;
  tracking_id: string | null;
  shipping_notes: string | null;
  created_at: string;
  history: OrderStatusHistoryEntry[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setResult(null);
    if (!orderNumber.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Order not found.");
      } else {
        setResult(data.order);
      }
    } catch {
      setErrorMsg("Unable to look up tracking right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E51C23]/40 bg-[#E51C23]/10 text-[#E51C23]">
          <Truck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-4xl font-extrabold italic uppercase text-white">
          Track Your Order
        </h1>
        <p className="mt-2 text-xs text-[#A1A1AA]">
          Enter your Order ID (e.g. TV-2026-...) or view full details in{" "}
          <Link href="/account/orders" className="text-white underline">
            My Orders
          </Link>
          .
        </p>
      </div>

      <form onSubmit={handleTrack} className="mt-8 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Enter Order Number (e.g. TV-10042)"
            className="w-full rounded-xl border border-[#303036] bg-[#141418] py-3 pl-10 pr-4 text-sm text-white focus:border-[#E51C23] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#E51C23] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
        >
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {errorMsg && (
        <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-center text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      {result && (
        <div className="mt-8 rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303036] pb-4">
            <div>
              <p className="text-xs text-[#A1A1AA]">Order Number</p>
              <p className="text-lg font-extrabold text-white">{result.order_number}</p>
            </div>
            <OrderStatusBadge status={result.status} />
          </div>

          {(result.courier_company || result.tracking_id) && (
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs">
              <p className="font-bold text-white">
                Courier: {result.courier_company || "Assigned"}
              </p>
              <p className="text-sky-200">
                Tracking ID: <strong>{result.tracking_id || "Pending"}</strong>
              </p>
              {result.shipping_notes && (
                <p className="mt-1 text-zinc-300">{result.shipping_notes}</p>
              )}
            </div>
          )}

          <OrderTimeline currentStatus={result.status} history={result.history} />
        </div>
      )}
    </div>
  );
}
