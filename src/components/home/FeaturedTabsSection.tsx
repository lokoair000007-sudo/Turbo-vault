"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import type { Product } from "@/types/database";

type TabKey = "featured" | "best_sellers" | "new_arrivals" | "offers";

export function FeaturedTabsSection({ products }: { products: Product[] }) {
  const [activeTab, setActiveTab] = useState<TabKey>("featured");

  const filtered = useMemo(() => {
    switch (activeTab) {
      case "best_sellers":
        return products.filter((p) => p.is_best_seller).slice(0, 10);
      case "new_arrivals":
        return products.filter((p) => p.is_new_arrival).slice(0, 10);
      case "offers":
        return products.filter((p) => p.discount_percent > 0).slice(0, 10);
      case "featured":
      default:
        return products.filter((p) => p.is_featured).slice(0, 10);
    }
  }, [activeTab, products]);

  const displayList = filtered.length > 0 ? filtered : products.slice(0, 5);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "featured", label: "Featured" },
    { key: "best_sellers", label: "Best Sellers" },
    { key: "new_arrivals", label: "New Arrivals" },
    { key: "offers", label: "Special Offers" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="racing-slash" />
          <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl">
            Featured Collectibles
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-5">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  active
                    ? "text-[#E51C23] underline underline-offset-8 decoration-2"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <Link
            href="/shop"
            className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-white"
          >
            Shop All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {displayList.length === 0 ? (
        <div className="rounded-2xl border border-[#303036] bg-[#141418] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            No products in the showroom yet
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Add your Hot Wheels and Majorette collectibles from{" "}
            <Link href="/admin/products" className="text-[#E51C23] underline">
              Owner Admin → Products
            </Link>{" "}
            to display them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {displayList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
