"use client";

import React, { useMemo, useState } from "react";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { getDiscountedPriceInr } from "@/lib/pricing";
import type { Category, Product } from "@/types/database";

interface CatalogBrowserProps {
  title: string;
  subtitle: string;
  products: Product[];
  categories: Category[];
  initialSearch?: string;
  initialBrand?: string;
  initialCategory?: string;
  initialSort?: string;
  lockBrand?: string;
  accentTheme?: "default" | "hotwheels" | "majorette";
}

const ACCENT_STYLES = {
  default: {
    slash: "#E51C23",
    titleGradient: "text-white",
    bannerBorder: "border-[#303036]",
    bannerBg: "",
    textAccent: "text-[#E51C23]",
  },
  hotwheels: {
    slash: "#FF5500",
    titleGradient:
      "bg-gradient-to-r from-[#FF4500] via-[#FF7A00] to-[#FFC700] bg-clip-text text-transparent",
    bannerBorder: "border-[#FF5500]/40",
    bannerBg:
      "bg-gradient-to-r from-[#FF4500]/12 via-[#141418] to-transparent rounded-2xl p-6 border",
    textAccent: "text-[#FF7A00]",
  },
  majorette: {
    slash: "#0084FF",
    titleGradient:
      "bg-gradient-to-r from-[#0077FF] via-[#38BDF8] to-white bg-clip-text text-transparent",
    bannerBorder: "border-[#0084FF]/40",
    bannerBg:
      "bg-gradient-to-r from-[#0077FF]/12 via-[#141418] to-transparent rounded-2xl p-6 border",
    textAccent: "text-[#38BDF8]",
  },
};

export function CatalogBrowser({
  title,
  subtitle,
  products,
  categories,
  initialSearch = "",
  initialBrand = "all",
  initialCategory = "all",
  initialSort = "newest",
  lockBrand,
  accentTheme = "default",
}: CatalogBrowserProps) {
  const accent = ACCENT_STYLES[accentTheme];
  const [search, setSearch] = useState(initialSearch);
  const [brand, setBrand] = useState(lockBrand || initialBrand);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [sort, setSort] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.series || "").toLowerCase().includes(q)
      );
    }

    if (brand !== "all") {
      list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
    }

    if (categorySlug !== "all") {
      list = list.filter((p) => p.category?.slug === categorySlug);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock_qty > 0);
    }

    if (offersOnly) {
      list = list.filter((p) => p.discount_percent > 0);
    }

    list = list.filter(
      (p) => getDiscountedPriceInr(p.price_inr, p.discount_percent) <= maxPrice
    );

    switch (sort) {
      case "price_asc":
        list.sort(
          (a, b) =>
            getDiscountedPriceInr(a.price_inr, a.discount_percent) -
            getDiscountedPriceInr(b.price_inr, b.discount_percent)
        );
        break;
      case "price_desc":
        list.sort(
          (a, b) =>
            getDiscountedPriceInr(b.price_inr, b.discount_percent) -
            getDiscountedPriceInr(a.price_inr, a.discount_percent)
        );
        break;
      case "popularity":
        list.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller));
        break;
      case "newest":
      default:
        list.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
    }

    return list;
  }, [products, search, brand, categorySlug, inStockOnly, offersOnly, maxPrice, sort]);

  const resetFilters = () => {
    setSearch("");
    if (!lockBrand) setBrand("all");
    setCategorySlug("all");
    setInStockOnly(false);
    setOffersOnly(false);
    setMaxPrice(3000);
    setSort("newest");
  };

  const filterControls = (
    <div className="space-y-6">
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Search
        </label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Model, SKU, series..."
            className="w-full rounded-lg border border-[#303036] bg-[#09090B] py-2 pl-9 pr-3 text-xs text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
          />
        </div>
      </div>

      {!lockBrand && (
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Brand
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["all", "Hot Wheels", "Majorette"].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  brand === b
                    ? "border-[#E51C23] bg-[#E51C23]/15 text-white"
                    : "border-[#303036] bg-[#09090B] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {b === "all" ? "All Brands" : b}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Category
        </label>
        <div className="mt-2 space-y-1.5">
          <button
            type="button"
            onClick={() => setCategorySlug("all")}
            className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
              categorySlug === "all"
                ? "bg-[#E51C23]/15 text-[#E51C23] font-semibold"
                : "text-[#A1A1AA] hover:bg-[#19191F] hover:text-white"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategorySlug(cat.slug)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                categorySlug === cat.slug
                  ? "bg-[#E51C23]/15 text-[#E51C23] font-semibold"
                  : "text-[#A1A1AA] hover:bg-[#19191F] hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-300">
          <span>Max Price</span>
          <span className="text-[#E51C23]">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={300}
          max={3000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-[#E51C23]"
        />
      </div>

      <div className="space-y-2.5 border-t border-[#303036] pt-4">
        <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#303036] accent-[#E51C23]"
          />
          In Stock Only
        </label>
        <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
          <input
            type="checkbox"
            checked={offersOnly}
            onChange={(e) => setOffersOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#303036] accent-[#E51C23]"
          />
          Discounted Deals Only
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full rounded-lg border border-[#303036] py-2 text-xs font-semibold text-[#A1A1AA] hover:border-white hover:text-white cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div
        className={`mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between transition-all duration-300 ${accent.bannerBorder} ${accent.bannerBg}`}
      >
        <div>
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-[22px] w-[5px] -skew-x-[18deg] rounded-[1px]"
              style={{
                backgroundColor: accent.slash,
                boxShadow: `0 0 14px ${accent.slash}`,
              }}
            />
            <h1
              className={`font-display text-3xl font-extrabold italic uppercase tracking-wide sm:text-4xl ${accent.titleGradient}`}
            >
              {title}
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#303036] bg-[#141418] px-3.5 py-2 text-xs font-semibold text-white lg:hidden cursor-pointer"
          >
            <Filter className={`h-3.5 w-3.5 ${accent.textAccent}`} />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#A1A1AA] hidden sm:block" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="rounded-lg border border-[#303036] bg-[#141418] px-3 py-2 text-xs font-medium text-white focus:border-[#E51C23] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-2xl border border-[#303036] bg-[#141418] p-5">
            {filterControls}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <p className="mb-4 text-xs font-medium text-[#A1A1AA]">
            Showing <span className="font-bold text-white">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "collectible" : "collectibles"}
          </p>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#303036] bg-[#141418] p-12 text-center">
              <p className="text-base font-semibold text-white">
                No die-cast models match those filters
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Try broadening your price ceiling or clearing search keywords.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-[#E51C23] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] overflow-y-auto border-r border-[#303036] bg-[#141418] p-5">
            <div className="mb-5 flex items-center justify-between border-b border-[#303036] pb-3">
              <span className="font-display text-lg font-bold uppercase text-white">
                Filter Garage
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterControls}
          </div>
        </div>
      )}
    </div>
  );
}
