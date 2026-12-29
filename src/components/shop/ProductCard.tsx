"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatInr,
  getDiscountedPriceInr,
  getPrimaryImage,
} from "@/lib/pricing";
import type { Product } from "@/types/database";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wishlisted = isInWishlist(product.id);
  const finalPrice = getDiscountedPriceInr(product.price_inr, product.discount_percent);
  const hasDiscount = product.discount_percent > 0;
  const inStock = product.stock_qty > 0;
  const imgUrl = getPrimaryImage(product);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-[#303036] bg-[#19191F] transition-all duration-300 hover:-translate-y-1 hover:border-[#E51C23]/60 hover:shadow-[0_12px_32px_rgba(229,28,35,0.12)]">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141418]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full p-2">
          <Image
            src={imgUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Brand Pill */}
        <span className="absolute left-2.5 top-2.5 rounded bg-[#09090B]/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-sm border border-[#303036]">
          {product.brand}
        </span>

        {/* Wishlist + Quick View */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
              wishlisted
                ? "border-[#E51C23] bg-[#E51C23] text-white"
                : "border-[#303036] bg-[#09090B]/70 text-zinc-300 hover:border-[#E51C23] hover:text-white"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-white" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#303036] bg-[#09090B]/70 text-zinc-300 opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:border-white hover:text-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65 backdrop-blur-[1px]">
            <span className="rounded-md border border-red-500/60 bg-[#09090B]/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-400">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-white transition-colors hover:text-[#E51C23]"
        >
          {product.name}
        </Link>

        {/* Price Row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-base font-bold tabular-nums text-white">
            {formatInr(finalPrice)}
          </span>
          {hasDiscount && (
            <>
              <span className="text-xs tabular-nums text-[#A1A1AA] line-through">
                {formatInr(product.price_inr)}
              </span>
              <span className="rounded bg-[#E51C23] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                {product.discount_percent}% OFF
              </span>
            </>
          )}
        </div>

        {/* Stock Status */}
        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium">
          {inStock ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-400">
                {product.stock_qty <= 4
                  ? `Only ${product.stock_qty} Left`
                  : "In Stock"}
              </span>
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-red-400" />
              <span className="text-red-400">Out of Stock</span>
            </>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          disabled={!inStock}
          onClick={() => addToCart(product, 1)}
          className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition-all ${
            inStock
              ? "bg-[#E51C23] text-white hover:bg-[#FF2B32] active:scale-[0.98] cursor-pointer shadow-[0_4px_14px_rgba(229,28,35,0.28)]"
              : "bg-[#24242B] text-zinc-500 cursor-not-allowed"
          }`}
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {inStock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  );
}
