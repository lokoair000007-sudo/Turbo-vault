"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Review } from "@/types/database";

export interface EligibleReviewItem {
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
}

export function ReviewsPageClient({
  reviews,
  eligibleItems,
  isSignedIn,
}: {
  reviews: Review[];
  eligibleItems: EligibleReviewItem[];
  isSignedIn: boolean;
}) {
  const router = useRouter();
  const { showToast } = useStore();
  const [starFilter, setStarFilter] = useState<number | "all">("all");

  const [selectedKey, setSelectedKey] = useState<string>(
    eligibleItems[0] ? `${eligibleItems[0].orderId}::${eligibleItems[0].productId}` : ""
  );
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return Number((total / reviews.length).toFixed(1));
  }, [reviews]);

  const breakdown = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => r.rating === star).length;
      const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
      return { star, count, pct };
    });
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (starFilter === "all") return reviews;
    return reviews.filter((r) => r.rating === starFilter);
  }, [reviews, starFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKey) return;
    const [order_id, product_id] = selectedKey.split("::");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id,
          product_id,
          rating,
          title,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Could Not Submit", data.error || "Please try again.", "error");
        return;
      }
      showToast("Review Published!", "Thank you for sharing your collector feedback.", "success");
      setTitle("");
      setComment("");
      setRating(5);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#303036] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="racing-slash" />
            <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
              Collector Reviews
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            100% genuine reviews linked to verified delivered orders — zero fabricated testimonials.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          Verified Purchases Only
        </div>
      </div>

      {/* Summary & Write Review Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Rating Summary */}
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-5">
          <div className="flex items-center gap-5">
            <div className="text-center">
              <p className="font-display text-5xl font-extrabold tabular-nums text-white">
                {reviews.length > 0 ? avgRating : "—"}
              </p>
              <div className="mt-1 flex items-center justify-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(avgRating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-700"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                {reviews.length} verified {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>

            <div className="flex-1 space-y-1.5">
              {breakdown.map((row) => (
                <button
                  key={row.star}
                  type="button"
                  onClick={() =>
                    setStarFilter(starFilter === row.star ? "all" : row.star)
                  }
                  className="flex w-full items-center gap-2 text-xs hover:opacity-100 cursor-pointer"
                >
                  <span className="w-7 text-left font-semibold text-zinc-300">
                    {row.star}★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#09090B]">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right tabular-nums text-[#A1A1AA]">
                    {row.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[#303036] pt-4">
            <button
              type="button"
              onClick={() => setStarFilter("all")}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer ${
                starFilter === "all"
                  ? "border-[#E51C23] bg-[#E51C23]/15 text-white"
                  : "border-[#303036] text-[#A1A1AA] hover:text-white"
              }`}
            >
              All ({reviews.length})
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStarFilter(s)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  starFilter === s
                    ? "border-amber-400 bg-amber-400/15 text-amber-300"
                    : "border-[#303036] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {s}★
              </button>
            ))}
          </div>
        </div>

        {/* Submit a Verified Review */}
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#E51C23]" />
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Write a Verified Review
            </h2>
          </div>

          {!isSignedIn ? (
            <div className="rounded-xl border border-[#303036] bg-[#09090B] p-5 text-xs text-[#A1A1AA] space-y-3">
              <p>
                Sign in with the account you used to purchase your collectible to submit a verified review.
              </p>
              <Link
                href="/login?redirect=/reviews"
                className="inline-flex rounded-lg bg-[#E51C23] px-4 py-2 font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
              >
                Sign In to Review
              </Link>
            </div>
          ) : eligibleItems.length === 0 ? (
            <div className="rounded-xl border border-[#303036] bg-[#09090B] p-5 text-xs text-[#A1A1AA] space-y-2">
              <p className="font-semibold text-zinc-200">
                No delivered orders ready for review yet.
              </p>
              <p>
                Once your order status is updated to <strong className="text-emerald-400">Delivered</strong>, your purchased Hot Wheels or Majorette cars will appear right here to review.
              </p>
              <Link
                href="/account/orders"
                className="inline-block pt-1 font-semibold text-[#E51C23] hover:underline"
              >
                View My Orders →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-zinc-300">
                    Select Delivered Item
                  </label>
                  <select
                    value={selectedKey}
                    onChange={(e) => setSelectedKey(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                  >
                    {eligibleItems.map((item) => (
                      <option
                        key={`${item.orderId}::${item.productId}`}
                        value={`${item.orderId}::${item.productId}`}
                      >
                        {item.productName} ({item.orderNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-zinc-300">Your Rating</label>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-700"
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
                placeholder="Headline (e.g., Mint blister card & super fast packing!)"
                className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell fellow collectors about card condition, packaging, and delivery..."
                className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E51C23] px-5 py-2.5 font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Publishing..." : "Publish Verified Review"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Reviews List */}
      <section>
        {filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-[#303036] bg-[#141418] p-12 text-center">
            <Star className="mx-auto h-9 w-9 text-[#A1A1AA]" />
            <p className="mt-3 text-base font-bold text-white">
              {reviews.length === 0
                ? "No customer reviews yet"
                : `No ${starFilter}-star reviews yet`}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Be the first verified collector to review a delivered Hot Wheels or Majorette order!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-[#303036] bg-[#19191F] p-5 transition-colors hover:border-[#E51C23]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  {rev.title && (
                    <h3 className="mt-3 text-sm font-bold text-white">{rev.title}</h3>
                  )}
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-4 border-t border-[#303036]/70 pt-3 text-[11px]">
                  <p className="font-semibold text-white">
                    {rev.author_name || "Verified Collector"}
                  </p>
                  {rev.product_name && (
                    <p className="truncate text-[#A1A1AA]">{rev.product_name}</p>
                  )}
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {new Date(rev.created_at).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                    })}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
