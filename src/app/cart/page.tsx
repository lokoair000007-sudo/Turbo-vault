"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatInr,
  getDiscountedPriceInr,
  getPrimaryImage,
} from "@/lib/pricing";
import { DEFAULT_STORE_SETTINGS } from "@/data/sample-catalog";

export default function CartPage() {
  const { cart, cartSubtotalInr, updateCartQty, removeFromCart, showToast } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
    description: string;
  } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const shippingCharge =
    cart.length === 0 ||
    cartSubtotalInr - (appliedCoupon?.discountInr || 0) >=
      DEFAULT_STORE_SETTINGS.free_shipping_threshold_inr
      ? 0
      : DEFAULT_STORE_SETTINGS.shipping_charge_inr;

  const finalTotal = Math.max(
    0,
    cartSubtotalInr - (appliedCoupon?.discountInr || 0) + shippingCharge
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalInr: cartSubtotalInr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Invalid Coupon", data.error || "Coupon not applicable", "error");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({
          code: data.code,
          discountInr: data.discountInr,
          description: data.description,
        });
        showToast("Coupon Applied", `Saved ${formatInr(data.discountInr)}!`, "success");
      }
    } catch {
      showToast("Error", "Could not validate coupon.", "error");
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3 border-b border-[#303036] pb-5">
        <span className="racing-slash" />
        <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
          Shopping Cart
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#303036] bg-[#141418] p-14 text-center">
          <ShoppingCart className="h-10 w-10 text-[#A1A1AA]" />
          <h2 className="mt-4 text-lg font-bold text-white">Your cart is empty</h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Explore Hot Wheels and Majorette castings to start building your order.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-3">
            {cart.map(({ product, quantity }) => {
              const unit = getDiscountedPriceInr(
                product.price_inr,
                product.discount_percent
              );
              return (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 rounded-xl border border-[#303036] bg-[#19191F] p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#303036] bg-[#141418]"
                  >
                    <Image
                      src={getPrimaryImage(product)}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#E51C23]">
                      {product.brand} · {product.sku}
                    </p>
                    <Link
                      href={`/product/${product.slug}`}
                      className="mt-0.5 block text-sm font-bold text-white hover:text-[#E51C23]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      Unit Price: {formatInr(unit)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-lg border border-[#303036] bg-[#141418]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="px-2.5 py-1.5 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="px-2.5 py-1.5 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[76px]">
                      <p className="text-sm font-bold tabular-nums text-white">
                        {formatInr(unit * quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label="Remove product"
                      className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                href="/shop"
                className="text-xs font-semibold text-[#A1A1AA] hover:text-white"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary Panel */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-5">
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. TURBO10)"
                    className="w-full rounded-lg border border-[#303036] bg-[#09090B] py-2 pl-8 pr-3 text-xs text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingCoupon}
                  className="rounded-lg border border-[#303036] bg-[#19191F] px-3.5 py-2 text-xs font-bold text-white hover:border-[#E51C23] cursor-pointer"
                >
                  Apply
                </button>
              </form>

              <div className="space-y-2.5 border-t border-[#303036] pt-4 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatInr(cartSubtotalInr)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatInr(appliedCoupon.discountInr)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-300">
                  <span>Shipping</span>
                  <span className="font-semibold tabular-nums">
                    {shippingCharge === 0 ? "FREE" : formatInr(shippingCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#303036] pt-3 text-base font-extrabold text-white">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatInr(finalTotal)}</span>
                </div>
              </div>

              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E51C23] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#A1A1AA]">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Server-verified pricing & Razorpay checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
