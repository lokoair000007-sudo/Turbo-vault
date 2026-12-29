"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Play,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Category, HeroSlide } from "@/types/database";

export interface CategoryWithCount extends Category {
  product_count?: number;
}

export function AdminAppearanceClient({
  initialSlides,
  initialCategories,
}: {
  initialSlides: HeroSlide[];
  initialCategories: CategoryWithCount[];
}) {
  const router = useRouter();
  const { showToast } = useStore();

  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [savingSlides, setSavingSlides] = useState(false);
  const [previewSlide, setPreviewSlide] = useState<HeroSlide | null>(null);

  const [categories, setCategories] =
    useState<CategoryWithCount[]>(initialCategories);
  const [savingCatId, setSavingCatId] = useState<string | null>(null);
  const [reorderingCats, setReorderingCats] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const [showNewCatForm, setShowNewCatForm] = useState(false);
  const [creatingCat, setCreatingCat] = useState(false);
  const [newCat, setNewCat] = useState({
    name: "",
    description: "",
    image_url: "/images/categories/hot-wheels.jpg",
    is_active: true,
  });

  const uploadImage = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      showToast("Upload Failed", data.error || "Could not upload image", "error");
      return null;
    }
    return data.url as string;
  };

  // ===================== HERO SLIDES =====================
  const handleSlideUpload = async (
    slideId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey(`slide-${slideId}`);
    try {
      const url = await uploadImage(file);
      if (url) {
        setSlides((prev) =>
          prev.map((s) => (s.id === slideId ? { ...s, image: url } : s))
        );
        showToast("Hero Image Uploaded", "Click Save All Slides to publish.", "success");
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleAddSlide = () => {
    setSlides((prev) => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        image: "/images/hero/hero-1.jpg",
        line1: "NEW DROP.",
        line2: "LIMITED RUN.",
        subtitle: "Freshly unboxed 1:64 die-cast legends.",
        description:
          "Shop authentic Hot Wheels, Majorette, and rare collector editions with safe India-wide shipping.",
        ctaLabel: "Shop Now",
        ctaHref: "/new-arrivals",
        is_active: true,
        sort_order: prev.length,
      },
    ]);
    showToast("Draft Slide Added", "Customize it and click Save All Slides.", "info");
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next.map((s, i) => ({ ...s, sort_order: i }));
    });
  };

  const handleDeleteSlide = (slide: HeroSlide) => {
    if (
      !window.confirm(
        `Delete slide "${slide.line1} ${slide.line2}"? Click Save All Slides afterward to commit.`
      )
    ) {
      return;
    }
    setSlides((prev) => prev.filter((s) => s.id !== slide.id));
    showToast("Slide Removed", "Click Save All Slides to publish changes.", "info");
  };

  const handleSaveSlides = async () => {
    setSavingSlides(true);
    try {
      const res = await fetch("/api/admin/hero-slides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Error", data.error || "Could not save hero slides", "error");
        return;
      }
      setSlides(data.slides);
      showToast("Hero Slides Published", "Homepage updated live!", "success");
      router.refresh();
    } finally {
      setSavingSlides(false);
    }
  };

  // ===================== CATEGORIES =====================
  const handleNewCatUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey("new-cat");
    try {
      const url = await uploadImage(file);
      if (url) {
        setNewCat((prev) => ({ ...prev, image_url: url }));
        showToast("Image Ready", "Preview updated.", "success");
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    setCreatingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCat),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Error", data.error || "Could not create category", "error");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setNewCat({
        name: "",
        description: "",
        image_url: "/images/categories/hot-wheels.jpg",
        is_active: true,
      });
      setShowNewCatForm(false);
      showToast("Category Created", `${data.category.name} is now live!`, "success");
      router.refresh();
    } finally {
      setCreatingCat(false);
    }
  };

  const handleCategoryUpload = async (
    catId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey(`cat-${catId}`);
    try {
      const url = await uploadImage(file);
      if (url) {
        setCategories((prev) =>
          prev.map((c) => (c.id === catId ? { ...c, image_url: url } : c))
        );
        showToast("Category Image Uploaded", "Click Save Category to publish.", "success");
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveCategory = async (cat: CategoryWithCount) => {
    setSavingCatId(cat.id);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cat.name,
          image_url: cat.image_url,
          description: cat.description,
          is_active: cat.is_active,
          display_order: cat.display_order,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Error", data.error || "Could not update category", "error");
        return;
      }
      showToast("Category Saved", `${cat.name} updated live!`, "success");
      router.refresh();
    } finally {
      setSavingCatId(null);
    }
  };

  const handleMoveCategory = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const temp = next[idx];
    next[idx] = next[target];
    next[target] = temp;
    const reindexed = next.map((c, i) => ({ ...c, display_order: i + 1 }));
    setCategories(reindexed);

    setReorderingCats(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reindexed.map((c) => c.id) }),
      });
      if (!res.ok) {
        showToast("Reorder Failed", "Could not persist order.", "error");
      } else {
        showToast("Order Updated", "Homepage categories reordered.", "success");
        router.refresh();
      }
    } finally {
      setReorderingCats(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryWithCount) => {
    const linked = cat.product_count || 0;
    const warning =
      linked > 0
        ? `Delete "${cat.name}"? ${linked} product(s) currently linked to it will be kept safely (just unassigned).`
        : `Delete category "${cat.name}" permanently?`;

    if (!window.confirm(warning)) return;

    setSavingCatId(cat.id);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Delete Failed", data.error || "Could not delete category", "error");
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      showToast(
        "Category Deleted",
        data.unlinkedProducts > 0
          ? `${data.unlinkedProducts} product(s) preserved.`
          : cat.name,
        "info"
      );
      router.refresh();
    } finally {
      setSavingCatId(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#303036] pb-5">
        <h1 className="font-display text-3xl font-extrabold italic uppercase text-white">
          Hero Slides &amp; Categories
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Manage unlimited homepage hero slides, preview before publishing, and create, edit, reorder, enable/disable, or safely delete categories.
        </p>
      </div>

      {/* SECTION 1: HERO SLIDES */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Homepage Hero Slides ({slides.length})
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Recommended ratio: <strong className="text-zinc-200">16:9 landscape (1920 × 1080 px)</strong> · Keep the car on the right side for headline space. Only <strong className="text-emerald-400">Active</strong> slides appear.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleAddSlide}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#303036] bg-[#141418] px-3.5 py-2 text-xs font-bold text-white hover:border-[#E51C23] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Slide
            </button>
            <button
              type="button"
              disabled={savingSlides}
              onClick={handleSaveSlides}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E51C23] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
            >
              {savingSlides ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {savingSlides ? "Saving..." : "Save All Slides"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {slides.map((slide, idx) => {
            const isActive = slide.is_active !== false;
            return (
              <div
                key={slide.id}
                className={`grid grid-cols-1 gap-5 rounded-2xl border p-5 transition-colors xl:grid-cols-12 ${
                  isActive
                    ? "border-[#303036] bg-[#141418]"
                    : "border-[#303036]/50 bg-[#141418]/50 opacity-75"
                }`}
              >
                <div className="min-w-0 space-y-2.5 xl:col-span-4">
                  <div className="relative aspect-video overflow-hidden rounded-xl border border-[#303036] bg-[#09090B]">
                    <Image
                      src={slide.image || "/images/hero/hero-1.jpg"}
                      alt={slide.line1}
                      fill
                      sizes="(max-width: 1024px) 100vw, 360px"
                      className="object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded bg-[#09090B]/85 px-2 py-0.5 text-[10px] font-bold text-white">
                      Slide {idx + 1}
                    </span>
                    <span
                      className={`absolute right-2 top-2 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isActive
                          ? "bg-emerald-500/90 text-[#09090B]"
                          : "bg-zinc-700 text-zinc-200"
                      }`}
                    >
                      {isActive ? "Active" : "Disabled"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center justify-center gap-1.5 rounded-lg border border-[#303036] bg-[#19191F] py-2 text-[11px] font-semibold text-white hover:border-[#E51C23] cursor-pointer">
                      {uploadingKey === `slide-${slide.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Upload (16:9)
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleSlideUpload(slide.id, e)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPreviewSlide(slide)}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-[#303036] bg-[#19191F] py-2 text-[11px] font-semibold text-white hover:border-white cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                  </div>
                  <p className="text-center text-[10px] text-[#A1A1AA]">
                    Best fit: 16:9 · 1920 × 1080 px (max 5 MB)
                  </p>
                </div>

                <div className="min-w-0 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:col-span-8 text-xs">
                  <div>
                    <label className="font-semibold text-zinc-300">
                      Headline Line 1 (White)
                    </label>
                    <input
                      type="text"
                      value={slide.line1}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, line1: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-zinc-300">
                      Headline Line 2 (Red)
                    </label>
                    <input
                      type="text"
                      value={slide.line2}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, line2: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-zinc-300">Image URL</label>
                    <input
                      type="text"
                      value={slide.image}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, image: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 font-mono text-[11px] text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-zinc-300">Subtitle</label>
                    <input
                      type="text"
                      value={slide.subtitle}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, subtitle: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-zinc-300">Description</label>
                    <textarea
                      rows={2}
                      value={slide.description}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, description: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-zinc-300">Button Text</label>
                    <input
                      type="text"
                      value={slide.ctaLabel}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, ctaLabel: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-zinc-300">Button Link</label>
                    <input
                      type="text"
                      value={slide.ctaHref}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, ctaHref: e.target.value } : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                    />
                  </div>

                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#303036]/70 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSlide(idx, -1)}
                        className="rounded-lg border border-[#303036] p-1.5 text-zinc-300 hover:border-white disabled:opacity-40 cursor-pointer"
                        aria-label="Move slide up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slides.length - 1}
                        onClick={() => moveSlide(idx, 1)}
                        className="rounded-lg border border-[#303036] p-1.5 text-zinc-300 hover:border-white disabled:opacity-40 cursor-pointer"
                        aria-label="Move slide down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlides((prev) =>
                            prev.map((s) =>
                              s.id === slide.id ? { ...s, is_active: !isActive } : s
                            )
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                          isActive
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-[#303036] bg-[#19191F] text-zinc-300"
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Eye className="h-3 w-3" /> Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Disabled
                          </>
                        )}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(slide)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-3 py-1.5 text-[11px] font-semibold text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: CATEGORIES */}
      <section className="space-y-4 border-t border-[#303036] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Category Cards ({categories.length})
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Recommended image ratio: <strong>3:2 landscape</strong> (900 × 600 px). Only active categories appear on the homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewCatForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E51C23] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New Category
          </button>
        </div>

        {/* Create New Category Panel */}
        {showNewCatForm && (
          <form
            onSubmit={handleCreateCategory}
            className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E51C23]/40 bg-[#141418] p-5 text-xs md:grid-cols-12"
          >
            <div className="space-y-2 md:col-span-4">
              <div className="relative h-36 overflow-hidden rounded-xl border border-[#303036] bg-[#09090B]">
                <Image
                  src={newCat.image_url || "/images/categories/hot-wheels.jpg"}
                  alt="New category preview"
                  fill
                  className="object-cover"
                />
              </div>
              <label className="flex items-center justify-center gap-1.5 rounded-lg border border-[#303036] bg-[#19191F] py-2 font-semibold text-white hover:border-[#E51C23] cursor-pointer">
                {uploadingKey === "new-cat" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                Upload Image (3:2)
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleNewCatUpload}
                />
              </label>
              <p className="text-center text-[10px] text-[#A1A1AA]">
                Best fit: 3:2 · 900 × 600 px (max 5 MB)
              </p>
            </div>
            <div className="space-y-3 md:col-span-8">
              <h3 className="font-display text-lg font-bold uppercase text-white">
                Create Category
              </h3>
              <input
                type="text"
                required
                placeholder="Category Name (e.g. Mini GT & Tarmac)"
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
              />
              <input
                type="text"
                placeholder="Short Description"
                value={newCat.description}
                onChange={(e) =>
                  setNewCat({ ...newCat, description: e.target.value })
                }
                className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
              />
              <input
                type="text"
                placeholder="Image URL"
                value={newCat.image_url}
                onChange={(e) =>
                  setNewCat({ ...newCat, image_url: e.target.value })
                }
                className="w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 font-mono text-[11px] text-white"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewCatForm(false)}
                  className="rounded-lg border border-[#303036] px-4 py-2 font-semibold text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCat}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E51C23] px-5 py-2 font-bold uppercase text-white cursor-pointer disabled:opacity-60"
                >
                  {creatingCat && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create Category
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className={`space-y-3 rounded-2xl border p-5 text-xs ${
                cat.is_active
                  ? "border-[#303036] bg-[#141418]"
                  : "border-[#303036]/50 bg-[#141418]/50 opacity-75"
              }`}
            >
              {/* Live Card Preview */}
              <div className="relative h-44 overflow-hidden rounded-xl border border-[#303036] bg-[#09090B]">
                <Image
                  src={cat.image_url || "/images/categories/hot-wheels.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 450px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/25 to-transparent" />
                <span className="absolute left-2.5 top-2.5 rounded bg-[#09090B]/80 px-2 py-0.5 text-[10px] font-bold text-zinc-200">
                  #{idx + 1} · {cat.product_count ?? 0} product(s)
                </span>
                <span
                  className={`absolute right-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                    cat.is_active
                      ? "bg-emerald-500/90 text-[#09090B]"
                      : "bg-zinc-700 text-zinc-200"
                  }`}
                >
                  {cat.is_active ? "Active" : "Hidden"}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <p className="text-base font-extrabold text-white">{cat.name}</p>
                  <p className="text-[11px] text-[#A1A1AA]">Live preview · /{cat.slug}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="font-semibold text-zinc-300">Category Name</label>
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.id === cat.id ? { ...c, name: e.target.value } : c
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Description</label>
                  <input
                    type="text"
                    value={cat.description || ""}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.id === cat.id ? { ...c, description: e.target.value } : c
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Image URL</label>
                  <input
                    type="text"
                    value={cat.image_url || ""}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.id === cat.id ? { ...c, image_url: e.target.value } : c
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 font-mono text-[11px] text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303036]/70 pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || reorderingCats}
                    onClick={() => handleMoveCategory(idx, -1)}
                    className="rounded-lg border border-[#303036] p-1.5 text-zinc-300 hover:border-white disabled:opacity-40 cursor-pointer"
                    aria-label="Move category up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1 || reorderingCats}
                    onClick={() => handleMoveCategory(idx, 1)}
                    className="rounded-lg border border-[#303036] p-1.5 text-zinc-300 hover:border-white disabled:opacity-40 cursor-pointer"
                    aria-label="Move category down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <label className="inline-flex items-center gap-1 rounded-lg border border-[#303036] bg-[#19191F] px-2.5 py-1.5 font-semibold text-white hover:border-[#E51C23] cursor-pointer">
                    {uploadingKey === `cat-${cat.id}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleCategoryUpload(cat.id, e)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.id === cat.id ? { ...c, is_active: !c.is_active } : c
                        )
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                      cat.is_active
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-[#303036] bg-[#19191F] text-zinc-300"
                    }`}
                  >
                    {cat.is_active ? "Active" : "Hidden"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={savingCatId === cat.id}
                    onClick={() => handleDeleteCategory(cat)}
                    className="rounded-lg border border-red-500/40 p-1.5 text-red-400 hover:bg-red-500/10 cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={savingCatId === cat.id}
                    onClick={() => handleSaveCategory(cat)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E51C23] px-3.5 py-1.5 font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer disabled:opacity-60"
                  >
                    {savingCatId === cat.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE HERO SLIDE PREVIEW MODAL */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-sm"
            onClick={() => setPreviewSlide(null)}
          />
          <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-[#303036] bg-[#09090B] shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewSlide(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-black/70 p-2 text-white hover:border-[#E51C23] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative min-h-[420px] w-full overflow-hidden">
              <Image
                src={previewSlide.image || "/images/hero/hero-1.jpg"}
                alt={previewSlide.line1}
                fill
                className="object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/80 to-transparent" />
              <div className="relative z-10 flex min-h-[420px] flex-col justify-center p-8 sm:p-12 max-w-xl">
                <div className="mb-3 inline-flex w-fit items-center rounded-full border border-[#E51C23]/40 bg-[#E51C23]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#E51C23]">
                  Live Hero Preview
                </div>
                <h2 className="font-display text-4xl font-extrabold italic uppercase leading-[0.95] text-white sm:text-5xl">
                  <span className="block">{previewSlide.line1}</span>
                  <span className="block text-[#E51C23]">{previewSlide.line2}</span>
                </h2>
                <p className="mt-3 text-base italic text-zinc-100">
                  {previewSlide.subtitle}
                </p>
                <p className="mt-2 text-xs text-[#A1A1AA]">
                  {previewSlide.description}
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
                    {previewSlide.ctaLabel || "Explore Collection"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#09090B]/60 px-4 py-2.5 text-xs font-bold uppercase text-white">
                    Our Story <Play className="h-3 w-3 fill-white" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
