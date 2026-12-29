"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2, Upload, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatInr, getPrimaryImage } from "@/lib/pricing";
import type { Category, Product } from "@/types/database";

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const { showToast } = useStore();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    brand: "Hot Wheels" as "Hot Wheels" | "Majorette" | "Other",
    category_id: categories[0]?.id || "",
    sku: "",
    description: "",
    condition: "Mint / Factory Sealed Card",
    scale: "1:64",
    series: "",
    year: 2025,
    price_inr: 499,
    discount_percent: 0,
    stock_qty: 10,
    is_featured: true,
    is_new_arrival: true,
    is_best_seller: false,
    is_active: true,
    imageUrlsText: "/images/products/charger-70.jpg",
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: "",
      brand: "Hot Wheels",
      category_id: categories[0]?.id || "",
      sku: "",
      description: "",
      condition: "Mint / Factory Sealed Card",
      scale: "1:64",
      series: "",
      year: 2025,
      price_inr: 499,
      discount_percent: 0,
      stock_qty: 10,
      is_featured: true,
      is_new_arrival: true,
      is_best_seller: false,
      is_active: true,
      imageUrlsText: "/images/products/charger-70.jpg",
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: p.brand,
      category_id: p.category_id || categories[0]?.id || "",
      sku: p.sku,
      description: p.description,
      condition: p.condition,
      scale: p.scale,
      series: p.series || "",
      year: p.year || 2025,
      price_inr: p.price_inr,
      discount_percent: p.discount_percent,
      stock_qty: p.stock_qty,
      is_featured: p.is_featured,
      is_new_arrival: p.is_new_arrival,
      is_best_seller: p.is_best_seller,
      is_active: p.is_active,
      imageUrlsText: p.images.map((i) => i.url).join("\n"),
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast("Upload Failed", data.error || "Check Storage bucket", "error");
      } else {
        setForm((prev) => ({
          ...prev,
          imageUrlsText: prev.imageUrlsText
            ? `${prev.imageUrlsText}\n${data.url}`
            : data.url,
        }));
        showToast("Image Uploaded", "Added to product gallery.", "success");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const urls = form.imageUrlsText
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

      const payload = {
        ...form,
        category_id: form.category_id || null,
        images: urls.map((url, idx) => ({
          url,
          alt_text: form.name,
          is_primary: idx === 0,
        })),
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Save Failed", data.error || "Check fields.", "error");
        return;
      }

      showToast(
        editingId ? "Product Updated" : "Product Created",
        form.name,
        "success"
      );
      setModalOpen(false);
      const listRes = await fetch("/api/admin/products");
      if (listRes.ok) {
        const listData = await listRes.json();
        setProducts(
          (listData.products || []).map((r: Record<string, unknown>) => ({
            ...r,
            images: r.product_images || [],
          })) as Product[]
        );
      }
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name} permanently?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product Deleted", name, "info");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303036] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
            Products & Inventory
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Manage Hot Wheels & Majorette stock, pricing, discounts, and multi-image galleries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Collectible
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#303036] bg-[#141418]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#303036] text-[#A1A1AA]">
              <th className="p-4">Product</th>
              <th className="p-4">Brand / SKU</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#303036]/60">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#09090B]">
                      <Image
                        src={getPrimaryImage(p)}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-white">{p.name}</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        {p.is_featured ? "Featured · " : ""}
                        {p.is_new_arrival ? "New Arrival" : ""}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-zinc-300">
                  <p className="font-semibold">{p.brand}</p>
                  <p className="text-[11px] text-[#A1A1AA]">{p.sku}</p>
                </td>
                <td className="p-4 font-bold tabular-nums text-white">
                  {formatInr(p.price_inr)}
                  {p.discount_percent > 0 && (
                    <span className="ml-1.5 rounded bg-[#E51C23] px-1.5 py-0.5 text-[10px]">
                      -{p.discount_percent}%
                    </span>
                  )}
                </td>
                <td className="p-4 font-bold tabular-nums">
                  <span
                    className={
                      p.stock_qty === 0
                        ? "text-red-400"
                        : p.stock_qty <= 5
                        ? "text-amber-300"
                        : "text-emerald-400"
                    }
                  >
                    {p.stock_qty}
                  </span>
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.is_active
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-zinc-700/40 text-zinc-400"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg border border-[#303036] p-1.5 text-zinc-300 hover:border-white hover:text-white cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="rounded-lg border border-[#303036] p-1.5 text-zinc-400 hover:border-red-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#303036] bg-[#141418] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#303036] pb-3">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {editingId ? "Edit Collectible" : "Add New Collectible"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Brand</label>
                <select
                  value={form.brand}
                  onChange={(e) =>
                    setForm({ ...form, brand: e.target.value as typeof form.brand })
                  }
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                >
                  <option value="Hot Wheels">Hot Wheels</option>
                  <option value="Majorette">Majorette</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Category</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">SKU *</label>
                <input
                  type="text"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Condition</label>
                <input
                  type="text"
                  value={form.condition}
                  onChange={(e) => setForm({ ...form, condition: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">MRP Price (INR) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price_inr}
                  onChange={(e) => setForm({ ...form, price_inr: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Discount (%)</label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={form.discount_percent}
                  onChange={(e) =>
                    setForm({ ...form, discount_percent: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Stock Qty *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.stock_qty}
                  onChange={(e) => setForm({ ...form, stock_qty: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Series</label>
                <input
                  type="text"
                  value={form.series}
                  onChange={(e) => setForm({ ...form, series: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300">
                      Product Images (one URL per line, first is primary)
                    </label>
                    <p className="text-[10px] text-[#A1A1AA]">
                      Any ratio works (1:1, 3:4, or 4:3 · recommended 1000 × 1000 px, max 5 MB) — full blister cards never crop.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#303036] bg-[#19191F] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer hover:border-[#E51C23]">
                    <Upload className="h-3 w-3" />
                    {uploading ? "Uploading..." : "Upload to Supabase"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  required
                  value={form.imageUrlsText}
                  onChange={(e) =>
                    setForm({ ...form, imageUrlsText: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 font-mono text-[11px] text-white"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1 text-xs text-zinc-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="accent-[#E51C23]"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_new_arrival}
                    onChange={(e) =>
                      setForm({ ...form, is_new_arrival: e.target.checked })
                    }
                    className="accent-[#E51C23]"
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_best_seller}
                    onChange={(e) =>
                      setForm({ ...form, is_best_seller: e.target.checked })
                    }
                    className="accent-[#E51C23]"
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-[#E51C23]"
                  />
                  Active Listing
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#303036] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#303036] px-4 py-2 text-xs font-semibold text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#E51C23] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
              >
                {saving ? "Saving..." : editingId ? "Update Product" : "Publish Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
