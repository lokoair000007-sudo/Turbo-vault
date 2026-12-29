"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStore } from "@/components/providers/StoreProvider";
import {
  GpsLocationButton,
  type DetectedAddress,
} from "@/components/location/GpsLocationButton";
import type { Address } from "@/types/database";

export default function AccountPage() {
  const router = useRouter();
  const { userId, profile, authLoading, wishlistIds, signOut, showToast, refreshAuth } =
    useStore();

  const [fullName, setFullName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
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

  useEffect(() => {
    if (!authLoading && !userId && isSupabaseConfigured()) {
      router.push("/login?redirect=/account");
    }
  }, [authLoading, userId, router]);

  const effectiveFullName = fullName ?? profile?.full_name ?? "";
  const effectivePhone = phone ?? profile?.phone ?? "";

  const loadAddresses = useCallback(async () => {
    if (!isSupabaseConfigured() || !userId) return;
    const res = await fetch("/api/account/addresses");
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses || []);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    async function fetchAddresses() {
      if (!isSupabaseConfigured() || !userId) return;
      const res = await fetch("/api/account/addresses");
      if (res.ok && active) {
        const data = await res.json();
        setAddresses(data.addresses || []);
      }
    }
    void fetchAddresses();
    return () => {
      active = false;
    };
  }, [userId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !isSupabaseConfigured()) return;
    setSavingProfile(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: effectiveFullName.trim(),
          phone: effectivePhone.trim(),
        })
        .eq("id", userId);
      if (error) {
        showToast("Update Failed", error.message, "error");
      } else {
        await refreshAuth();
        showToast("Profile Updated", "Your collector details are saved.", "success");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("Invalid Address", data.error || "Check address fields.", "error");
      return;
    }
    showToast("Address Saved", "Added to your address book.", "success");
    setShowAddrForm(false);
    loadAddresses();
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Address Removed", undefined, "info");
      loadAddresses();
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl border border-[#303036] bg-[#141418]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#303036] pb-5">
        <div className="flex items-center gap-3">
          <span className="racing-slash" />
          <div>
            <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
              Collector Account
            </h1>
            <p className="text-xs text-[#A1A1AA]">{profile?.email || "Manage profile & orders"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            router.push("/");
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303036] bg-[#141418] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-[#E51C23] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>

      {/* Quick Navigation Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/account/orders"
          className="flex items-center gap-4 rounded-xl border border-[#303036] bg-[#141418] p-5 hover:border-[#E51C23] transition-colors"
        >
          <Package className="h-7 w-7 text-[#E51C23]" />
          <div>
            <p className="text-sm font-bold text-white">Order History</p>
            <p className="text-xs text-[#A1A1AA]">Track shipments & invoices</p>
          </div>
        </Link>
        <Link
          href="/wishlist"
          className="flex items-center gap-4 rounded-xl border border-[#303036] bg-[#141418] p-5 hover:border-[#E51C23] transition-colors"
        >
          <Heart className="h-7 w-7 text-[#E51C23]" />
          <div>
            <p className="text-sm font-bold text-white">
              Wishlist ({wishlistIds.length})
            </p>
            <p className="text-xs text-[#A1A1AA]">Saved Die-Cast Models</p>
          </div>
        </Link>
        <Link
          href="/track-order"
          className="flex items-center gap-4 rounded-xl border border-[#303036] bg-[#141418] p-5 hover:border-[#E51C23] transition-colors"
        >
          <MapPin className="h-7 w-7 text-[#E51C23]" />
          <div>
            <p className="text-sm font-bold text-white">Live Order Tracker</p>
            <p className="text-xs text-[#A1A1AA]">Check courier progress</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-5 h-fit"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <User className="h-4 w-4 text-[#E51C23]" />
            Profile Information
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300">Full Name</label>
            <input
              type="text"
              value={effectiveFullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300">Email</label>
            <input
              type="email"
              disabled
              value={profile?.email || ""}
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B]/60 px-3.5 py-2.5 text-sm text-[#A1A1AA]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300">Phone Number</label>
            <input
              type="tel"
              value={effectivePhone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full rounded-xl bg-[#E51C23] py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
          >
            {savingProfile ? "Saving..." : "Update Profile"}
          </button>
        </form>

        {/* Address Book */}
        <div className="space-y-4 rounded-2xl border border-[#303036] bg-[#141418] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <MapPin className="h-4 w-4 text-[#E51C23]" />
              Saved Delivery Addresses
            </div>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#303036] bg-[#19191F] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#E51C23] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Address
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#303036] bg-[#09090B] p-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <GpsLocationButton
                  onLocationDetected={(detected: DetectedAddress) => {
                    setAddrForm((prev) => ({
                      ...prev,
                      line1: detected.line1 || prev.line1,
                      line2: detected.line2 || prev.line2,
                      city: detected.city || prev.city,
                      state: detected.state || prev.state,
                      pin_code: detected.pin_code || prev.pin_code,
                      country: detected.country || prev.country,
                    }));
                    showToast("GPS Location Filled", detected.formatted, "success");
                  }}
                />
              </div>
              <input
                type="text"
                required
                placeholder="Label (Home / Office)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="Recipient Full Name"
                value={addrForm.full_name}
                onChange={(e) => setAddrForm({ ...addrForm, full_name: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="tel"
                required
                placeholder="Phone (+91...)"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={addrForm.email}
                onChange={(e) => setAddrForm({ ...addrForm, email: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="Address Line 1"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Address Line 2 (Optional)"
                value={addrForm.line2}
                onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="6-digit PIN Code"
                value={addrForm.pin_code}
                onChange={(e) => setAddrForm({ ...addrForm, pin_code: e.target.value })}
                className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#E51C23] py-2 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="rounded-xl border border-[#303036] bg-[#09090B] p-6 text-center text-xs text-[#A1A1AA]">
              No saved delivery addresses yet. Add one now or save during checkout.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-col justify-between rounded-xl border border-[#303036] bg-[#19191F] p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#E51C23]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#E51C23]">
                        {addr.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 font-bold text-white">{addr.full_name}</p>
                    <p className="mt-1 text-zinc-300">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}
                    </p>
                    <p className="text-zinc-300">
                      {addr.city}, {addr.state} - {addr.pin_code}
                    </p>
                    <p className="mt-1 text-[#A1A1AA]">{addr.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
