"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Coupon } from "@/types/database";

export function AdminCouponsClient({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const router = useRouter();
  const { showToast } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrder, setMinOrder] = useState(999);
  const [maxDiscount, setMaxDiscount] = useState(300);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discount_type: discountType,
        discount_value: discountValue,
        min_order_inr: minOrder,
        max_discount_inr: discountType === "percent" ? maxDiscount : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("Error", data.error || "Could not create coupon", "error");
      return;
    }
    setCoupons((prev) => [data.coupon, ...prev]);
    setCode("");
    setDescription("");
    showToast("Coupon Created", data.coupon.code, "success");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast("Coupon Removed", undefined, "info");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#303036] pb-5">
        <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
          Promo Coupons
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Configure collector promo codes validated server-side during Razorpay checkout.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#303036] bg-[#141418] p-5 sm:grid-cols-6 text-xs"
      >
        <input
          type="text"
          required
          placeholder="CODE (e.g. RACE15)"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-2 rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as "percent" | "flat")}
          className="rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
        >
          <option value="percent">Percent (%)</option>
          <option value="flat">Flat (₹)</option>
        </select>
        <input
          type="number"
          min={1}
          value={discountValue}
          onChange={(e) => setDiscountValue(Number(e.target.value))}
          placeholder="Value"
          className="rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E51C23] px-4 py-2 font-bold uppercase text-white cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
        <div className="sm:col-span-3 flex items-center gap-2 text-[#A1A1AA]">
          <span>Min Order ₹:</span>
          <input
            type="number"
            min={0}
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            className="w-28 rounded border border-[#303036] bg-[#09090B] px-2 py-1 text-white"
          />
          {discountType === "percent" && (
            <>
              <span>Max Cap ₹:</span>
              <input
                type="number"
                min={0}
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(Number(e.target.value))}
                className="w-28 rounded border border-[#303036] bg-[#09090B] px-2 py-1 text-white"
              />
            </>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="flex items-start justify-between rounded-xl border border-[#303036] bg-[#141418] p-4 text-xs"
          >
            <div>
              <span className="rounded bg-[#E51C23]/15 px-2 py-0.5 font-extrabold text-[#E51C23]">
                {c.code}
              </span>
              <p className="mt-2 font-semibold text-white">
                {c.discount_type === "percent"
                  ? `${c.discount_value}% OFF`
                  : `₹${c.discount_value} OFF`}{" "}
                (Min ₹{c.min_order_inr})
              </p>
              <p className="mt-0.5 text-[#A1A1AA]">{c.description}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(c.id)}
              className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
