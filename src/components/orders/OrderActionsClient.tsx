"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, XCircle } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { OrderItem, OrderStatus } from "@/types/database";

export function OrderActionsClient({
  orderId,
  status,
  items,
}: {
  orderId: string;
  status: OrderStatus;
  items: OrderItem[];
}) {
  const router = useRouter();
  const { showToast } = useStore();
  const [cancelling, setCancelling] = useState(false);

  const [reviewItem, setReviewItem] = useState<string>(items[0]?.product_id || "");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const canCancel = ["Order Placed", "Payment Confirmed", "Processing"].includes(status);
  const canReview = status === "Delivered" && items.some((i) => i.product_id);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Cannot Cancel", data.error || "Failed to update order.", "error");
      } else {
        showToast("Order Updated", data.message || "Cancellation processed.", "info");
        router.refresh();
      }
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: reviewItem,
          order_id: orderId,
          rating,
          title,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Review Error", data.error || "Could not submit review.", "error");
      } else {
        showToast("Review Published", "Thank you for reviewing your collectible!", "success");
        setTitle("");
        setComment("");
        router.refresh();
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      {canCancel && (
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white">Need to cancel this order?</p>
            <p className="text-xs text-[#A1A1AA]">
              Cancellation / refund requests are allowed before the parcel is packed.
            </p>
          </div>
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancelOrder}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
          >
            <XCircle className="h-4 w-4" />
            {cancelling ? "Processing..." : "Cancel Order"}
          </button>
        </div>
      )}

      {canReview && (
        <form
          onSubmit={handleReviewSubmit}
          className="space-y-4 rounded-2xl border border-[#303036] bg-[#141418] p-6"
        >
          <h3 className="font-display text-xl font-bold uppercase text-white">
            Write a Verified Buyer Review
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-zinc-300">Collectible</label>
              <select
                value={reviewItem}
                onChange={(e) => setReviewItem(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
              >
                {items
                  .filter((i) => i.product_id)
                  .map((i) => (
                    <option key={i.id} value={i.product_id!}>
                      {i.product_name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-300">Rating</label>
              <div className="mt-1.5 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? "fill-amber-400 text-amber-400" : "text-zinc-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline (e.g., Mint card & fast delivery)"
            className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2 text-xs text-white"
          />
          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your honest feedback on packaging and casting quality..."
            className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2 text-xs text-white"
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
          >
            {submittingReview ? "Submitting..." : "Publish Verified Review"}
          </button>
        </form>
      )}
    </div>
  );
}
