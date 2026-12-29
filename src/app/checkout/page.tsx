"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Script from "next/script";
import {
  AlertCircle,
  Lock,
  MapPin,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  formatInr,
  getDiscountedPriceInr,
  getPrimaryImage,
} from "@/lib/pricing";
import { DEFAULT_STORE_SETTINGS } from "@/data/sample-catalog";
import {
  GpsLocationButton,
  type DetectedAddress,
} from "@/components/location/GpsLocationButton";
import type { Address } from "@/types/database";

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCoupon = searchParams.get("coupon") || "";

  const {
    userId,
    profile,
    authLoading,
    cart,
    cartSubtotalInr,
    clearCart,
    showToast,
  } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [saveAddress, setSaveAddress] = useState(true);
  const [form, setForm] = useState({
    label: "Home",
    full_name: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pin_code: "",
    country: "India",
  });

  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [discountInr, setDiscountInr] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!authLoading && !userId && isSupabaseConfigured()) {
      router.push("/login?redirect=/checkout");
    }
  }, [authLoading, userId, router]);

  const [prefilledId, setPrefilledId] = useState<string | null>(null);
  if (profile && profile.id !== prefilledId) {
    setPrefilledId(profile.id);
    setForm((prev) => ({
      ...prev,
      full_name: prev.full_name || profile.full_name || "",
      email: prev.email || profile.email || "",
      phone: prev.phone || profile.phone || "",
    }));
  }

  useEffect(() => {
    let active = true;
    async function fetchSaved() {
      if (!userId || !isSupabaseConfigured()) return;
      const res = await fetch("/api/account/addresses");
      if (res.ok && active) {
        const data = await res.json();
        setSavedAddresses(data.addresses || []);
      }
    }
    void fetchSaved();
    return () => {
      active = false;
    };
  }, [userId]);

  const validateCoupon = useCallback(
    async (codeToCheck: string) => {
      if (!codeToCheck.trim()) return;
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeToCheck.trim(),
          subtotalInr: cartSubtotalInr,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDiscountInr(data.discountInr);
        setAppliedCode(data.code);
      } else {
        setDiscountInr(0);
        setAppliedCode(null);
      }
    },
    [cartSubtotalInr]
  );

  useEffect(() => {
    if (!initialCoupon || cartSubtotalInr <= 0) return;
    let active = true;
    void (async () => {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: initialCoupon.trim(),
          subtotalInr: cartSubtotalInr,
        }),
      });
      if (!active) return;
      const data = await res.json();
      if (res.ok) {
        setDiscountInr(data.discountInr);
        setAppliedCode(data.code);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialCoupon, cartSubtotalInr]);

  const shippingInr =
    cart.length === 0 ||
    cartSubtotalInr - discountInr >= DEFAULT_STORE_SETTINGS.free_shipping_threshold_inr
      ? 0
      : DEFAULT_STORE_SETTINGS.shipping_charge_inr;

  const finalTotal = Math.max(0, cartSubtotalInr - discountInr + shippingInr);

  const selectSavedAddress = (addr: Address) => {
    setForm({
      label: addr.label || "Home",
      full_name: addr.full_name,
      phone: addr.phone,
      email: addr.email,
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      state: addr.state,
      pin_code: addr.pin_code,
      country: addr.country || "India",
    });
    setSaveAddress(false);
  };

  const handlePayWithRazorpay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!userId && isSupabaseConfigured()) {
      router.push("/login?redirect=/checkout");
      return;
    }

    if (cart.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }

    setProcessing(true);
    try {
      const createRes = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
          shippingAddress: form,
          couponCode: appliedCode,
          saveAddress,
        }),
      });

      const orderPayload = await createRes.json();
      if (!createRes.ok) {
        setErrorMsg(orderPayload.error || "Could not create Razorpay order.");
        setProcessing(false);
        return;
      }

      if (!window.Razorpay) {
        setErrorMsg(
          "Razorpay checkout script failed to load. Please disable adblockers and retry."
        );
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderPayload.razorpayKeyId,
        amount: orderPayload.amountPaise,
        currency: orderPayload.currency,
        name: "Turbo Vault Die-Cast",
        description: `Order ${orderPayload.orderNumber}`,
        order_id: orderPayload.razorpayOrderId,
        prefill: {
          name: form.full_name,
          email: form.email,
          contact: form.phone,
        },
        theme: {
          color: "#E51C23",
        },
        handler: async (response: RazorpayResponse) => {
          const verifyRes = await fetch("/api/checkout/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: orderPayload.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setErrorMsg(
              verifyData.error || "Payment verification failed. Contact support."
            );
            setProcessing(false);
            return;
          }

          clearCart();
          showToast(
            "Payment Confirmed!",
            `Order ${verifyData.orderNumber} is now confirmed.`,
            "success"
          );
          router.push(`/account/orders/${verifyData.orderId}`);
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            showToast("Payment Cancelled", "You closed the Razorpay window.", "info");
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setProcessing(false);
        setErrorMsg(
          resp?.error?.description || "Payment failed. No amount was captured."
        );
      });

      rzp.open();
    } catch {
      setErrorMsg("Network error while initializing payment.");
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Your garage cart is empty. Add collectibles before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="mb-8 flex items-center gap-3 border-b border-[#303036] pb-5">
        <span className="racing-slash" />
        <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
          Secure Checkout
        </h1>
      </div>

      {!userId && !authLoading && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          <span>Authentication is required before completing payment.</span>
          <Link
            href="/login?redirect=/checkout"
            className="rounded-lg bg-[#E51C23] px-4 py-1.5 font-bold text-white"
          >
            Sign In to Continue
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handlePayWithRazorpay}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Delivery Details */}
        <div className="space-y-6 lg:col-span-7">
          {savedAddresses.length > 0 && (
            <div className="rounded-2xl border border-[#303036] bg-[#141418] p-5">
              <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
                <MapPin className="h-4 w-4 text-[#E51C23]" />
                Saved Delivery Addresses
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr)}
                    className="rounded-xl border border-[#303036] bg-[#19191F] p-3 text-left text-xs hover:border-[#E51C23] cursor-pointer"
                  >
                    <p className="font-bold text-white">
                      {addr.label} · {addr.full_name}
                    </p>
                    <p className="mt-0.5 truncate text-[#A1A1AA]">
                      {addr.line1}, {addr.city} - {addr.pin_code}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                Shipping Address
              </h2>
              <GpsLocationButton
                onLocationDetected={(detected: DetectedAddress) => {
                  setForm((prev) => ({
                    ...prev,
                    line1: detected.line1 || prev.line1,
                    line2: detected.line2 || prev.line2,
                    city: detected.city || prev.city,
                    state: detected.state || prev.state,
                    pin_code: detected.pin_code || prev.pin_code,
                    country: detected.country || prev.country,
                  }));
                  showToast(
                    "GPS Location Applied",
                    detected.formatted,
                    "success"
                  );
                }}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Address Line 1 *</label>
              <input
                type="text"
                required
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                placeholder="Flat / House No., Building, Street"
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Address Line 2</label>
              <input
                type="text"
                value={form.line2}
                onChange={(e) => setForm({ ...form, line2: e.target.value })}
                placeholder="Landmark / Area (Optional)"
                className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">City *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">State *</label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pin_code}
                  onChange={(e) => setForm({ ...form, pin_code: e.target.value })}
                  placeholder="400050"
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="h-4 w-4 rounded accent-[#E51C23]"
              />
              Save this delivery address to my account
            </label>
          </div>
        </div>

        {/* Right: Order Summary & Pay */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-5">
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
              Order Summary
            </h2>

            <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
              {cart.map(({ product, quantity }) => {
                const unit = getDiscountedPriceInr(
                  product.price_inr,
                  product.discount_percent
                );
                return (
                  <div key={product.id} className="flex items-center gap-3 text-xs">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#09090B]">
                      <Image
                        src={getPrimaryImage(product)}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-semibold text-white">{product.name}</p>
                      <p className="text-[#A1A1AA]">Qty: {quantity}</p>
                    </div>
                    <span className="font-bold tabular-nums text-white">
                      {formatInr(unit * quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div className="flex gap-2 border-t border-[#303036] pt-4">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Promo code (TURBO10)"
                  className="w-full rounded-lg border border-[#303036] bg-[#09090B] py-2 pl-8 pr-3 text-xs text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => validateCoupon(couponInput)}
                className="rounded-lg border border-[#303036] bg-[#19191F] px-3.5 py-2 text-xs font-bold text-white hover:border-[#E51C23] cursor-pointer"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2 border-t border-[#303036] pt-4 text-xs">
              <div className="flex justify-between text-zinc-300">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(cartSubtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({appliedCode})</span>
                  <span className="tabular-nums">-{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-300">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingInr === 0 ? "FREE" : formatInr(shippingInr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#303036] pt-3 text-lg font-extrabold text-white">
                <span>Payable</span>
                <span className="tabular-nums">{formatInr(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E51C23] py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_6px_24px_rgba(229,28,35,0.4)] hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              {processing
                ? "Initializing Razorpay..."
                : `Pay ${formatInr(finalTotal)} with Razorpay`}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#A1A1AA]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>UPI · Debit/Credit Cards · NetBanking · Test Mode Ready</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
