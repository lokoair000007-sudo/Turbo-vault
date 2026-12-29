"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Review } from "@/types/database";

const TRUST_BADGES = [
  { icon: Award, label: "Premium Quality" },
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: Truck, label: "Fast Delivery" },
  { icon: RotateCcw, label: "Easy Returns" },
];

export function CommunityAndTrustSection({ reviews }: { reviews: Review[] }) {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Subscription Failed", data.error || "Please try again.", "error");
      } else {
        showToast("Welcome to the Pit Crew", data.message || "Subscribed to drop alerts!", "success");
        setEmail("");
      }
    } catch {
      showToast("Error", "Network error while subscribing.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-[#303036] bg-[#141418]/70">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Column 1: Genuine Verified Customer Reviews */}
        <div className="lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold italic uppercase tracking-wide text-white">
              What Our Collectors Say
            </h3>
            <Link
              href="/reviews"
              className="text-[11px] font-semibold text-[#E51C23] hover:underline"
            >
              View All →
            </Link>
          </div>
          {reviews.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#303036] bg-[#19191F] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                100% Verified Buyer Reviews Only
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                We only display reviews submitted by collectors with verified delivered orders.
                No fabricated testimonials—leave a review from your order history after delivery!
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {reviews.slice(0, 2).map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-[#303036] bg-[#19191F] p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Purchase
                    </span>
                  </div>
                  <p className="mt-2 text-xs italic leading-relaxed text-zinc-200">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <p className="mt-2 text-[11px] font-semibold text-[#A1A1AA]">
                    — {rev.author_name || "Collector"}
                    {rev.product_name ? ` · ${rev.product_name}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Trusted by Collectors */}
        <div className="lg:col-span-4 lg:border-x lg:border-[#303036] lg:px-8">
          <h3 className="font-display text-lg font-extrabold italic uppercase tracking-wide text-white text-left lg:text-center">
            Trusted by Collectors
          </h3>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
            {TRUST_BADGES.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.label}
                  className="flex flex-col items-center rounded-xl border border-[#303036]/70 bg-[#19191F]/60 p-3.5 text-center"
                >
                  <Icon className="h-6 w-6 text-white" />
                  <span className="mt-2 text-xs font-medium text-zinc-200">
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 3: Join Our Community */}
        <div className="lg:col-span-4">
          <h3 className="font-display text-lg font-extrabold italic uppercase tracking-wide text-white">
            Join Our Community
          </h3>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            Stay updated with new arrivals, limited drops and exclusive offers!
          </p>

          <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#E51C23] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "..." : "Subscribe"}
            </button>
          </form>

          <div className="mt-4 flex items-center gap-2.5">
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#303036] bg-[#19191F] text-zinc-300 hover:border-[#E51C23] hover:text-white"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#303036] bg-[#19191F] text-zinc-300 hover:border-[#E51C23] hover:text-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Collector Community"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#303036] bg-[#19191F] text-zinc-300 hover:border-[#E51C23] hover:text-white"
            >
              <MessageSquare className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
