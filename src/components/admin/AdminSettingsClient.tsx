"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/providers/StoreProvider";
import type { StoreSettings } from "@/types/database";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: StoreSettings;
}) {
  const router = useRouter();
  const { showToast } = useStore();
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Error", data.error || "Failed to save settings.", "error");
      } else {
        showToast("Settings Saved", "Store configuration updated.", "success");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="border-b border-[#303036] pb-5">
        <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
          Store Settings
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Configure shop branding, shipping charges, free-shipping threshold, and policies.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#303036] bg-[#141418] p-6 sm:grid-cols-2 text-xs">
        <div>
          <label className="font-semibold text-zinc-300">Store Name</label>
          <input
            type="text"
            value={form.store_name}
            onChange={(e) => setForm({ ...form, store_name: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="font-semibold text-zinc-300">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="font-semibold text-zinc-300">Support Email</label>
          <input
            type="email"
            value={form.support_email}
            onChange={(e) => setForm({ ...form, support_email: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="font-semibold text-zinc-300">Support Phone</label>
          <input
            type="text"
            value={form.support_phone}
            onChange={(e) => setForm({ ...form, support_phone: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="font-semibold text-zinc-300">Shipping Charge (₹)</label>
          <input
            type="number"
            min={0}
            value={form.shipping_charge_inr}
            onChange={(e) =>
              setForm({ ...form, shipping_charge_inr: Number(e.target.value) })
            }
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="font-semibold text-zinc-300">Free Shipping Threshold (₹)</label>
          <input
            type="number"
            min={0}
            value={form.free_shipping_threshold_inr}
            onChange={(e) =>
              setForm({
                ...form,
                free_shipping_threshold_inr: Number(e.target.value),
              })
            }
            className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-[#E51C23] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
      >
        {saving ? "Saving..." : "Save Store Settings"}
      </button>
    </form>
  );
}
