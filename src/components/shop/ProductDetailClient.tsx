"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Heart,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/shop/ProductCard";
import { formatInr, getDiscountedPriceInr } from "@/lib/pricing";
import type { Product, Review } from "@/types/database";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  reviews: Review[];
}

export function ProductDetailClient({
  product,
  related,
  reviews,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            url: "/images/products/charger-70.jpg",
            alt_text: product.name,
            sort_order: 0,
            is_primary: true,
          },
        ];

  const [selectedImg, setSelectedImg] = useState(images[0].url);
  const [qty, setQty] = useState(1);

  const finalPrice = getDiscountedPriceInr(product.price_inr, product.discount_percent);
  const inStock = product.stock_qty > 0;
  const wishlisted = isInWishlist(product.id);

  const handleBuyNow = () => {
    addToCart(product, qty);
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-[#A1A1AA]">
        <Link href="/" className="hover:text-white">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-white">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-white"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="truncate text-white">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] p-3">
            <Image
              src={selectedImg}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
            {product.discount_percent > 0 && (
              <span className="absolute left-4 top-4 rounded-md bg-[#E51C23] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                {product.discount_percent}% OFF
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5">
              {images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImg(img.url)}
                  className={`relative aspect-square overflow-hidden rounded-lg border bg-[#141418] p-1 cursor-pointer ${
                    selectedImg === img.url
                      ? "border-[#E51C23]"
                      : "border-[#303036] opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt_text || product.name}
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E51C23]">
            <span>{product.brand}</span>
            {product.series && (
              <>
                <span className="text-[#303036]">•</span>
                <span className="text-[#A1A1AA]">{product.series}</span>
              </>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
            <span>
              SKU: <strong className="text-zinc-200">{product.sku}</strong>
            </span>
            <span>
              Scale: <strong className="text-zinc-200">{product.scale}</strong>
            </span>
            {product.year && (
              <span>
                Year: <strong className="text-zinc-200">{product.year}</strong>
              </span>
            )}
          </div>

          {/* Pricing */}
          <div className="mt-5 flex items-baseline gap-3 border-y border-[#303036] py-4">
            <span className="text-3xl font-extrabold tabular-nums text-white">
              {formatInr(finalPrice)}
            </span>
            {product.discount_percent > 0 && (
              <>
                <span className="text-base tabular-nums text-[#A1A1AA] line-through">
                  {formatInr(product.price_inr)}
                </span>
                <span className="rounded bg-[#E51C23]/15 px-2 py-0.5 text-xs font-bold text-[#E51C23]">
                  Save {formatInr(product.price_inr - finalPrice)}
                </span>
              </>
            )}
          </div>

          {/* Condition & Stock */}
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#303036] bg-[#141418] p-3">
              <p className="text-[#A1A1AA]">Condition</p>
              <p className="mt-0.5 font-semibold text-white">{product.condition}</p>
            </div>
            <div className="rounded-xl border border-[#303036] bg-[#141418] p-3">
              <p className="text-[#A1A1AA]">Availability</p>
              {inStock ? (
                <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In Stock ({product.stock_qty} units)
                </p>
              ) : (
                <p className="mt-0.5 font-semibold text-red-400">Out of Stock</p>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="mt-5 text-sm leading-relaxed text-zinc-300">
            {product.description}
          </p>

          {/* Quantity & CTA Buttons */}
          <div className="mt-7 space-y-3">
            {inStock && (
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-lg border border-[#303036] bg-[#141418]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-2 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold tabular-nums text-white">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock_qty, q + 1))}
                    aria-label="Increase quantity"
                    className="px-3 py-2 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => addToCart(product, qty)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E51C23] px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_6px_24px_rgba(229,28,35,0.35)] transition-all hover:bg-[#FF2B32] disabled:bg-zinc-800 disabled:text-zinc-500 cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                {inStock ? "Add to Cart" : "Out of Stock"}
              </button>

              {inStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#19191F] px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:border-white cursor-pointer"
                >
                  <Zap className="h-4 w-4 text-amber-400" />
                  Buy Now
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Save to wishlist"
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border cursor-pointer ${
                  wishlisted
                    ? "border-[#E51C23] bg-[#E51C23]/15 text-[#E51C23]"
                    : "border-[#303036] bg-[#141418] text-zinc-300 hover:border-white"
                }`}
              >
                <Heart className={`h-5 w-5 ${wishlisted ? "fill-[#E51C23]" : ""}`} />
              </button>
            </div>
          </div>

          {/* Collector Packing Guarantees */}
          <div className="mt-7 grid grid-cols-1 gap-2.5 rounded-xl border border-[#303036] bg-[#141418] p-4 sm:grid-cols-3 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 shrink-0 text-[#E51C23]" />
              <span>Bubble-wrapped box</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>100% Authentic Casting</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-sky-400" />
              <span>Free ship ₹1,499+</span>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Customer Reviews for this Product */}
      <section className="mt-14 border-t border-[#303036] pt-10">
        <div className="flex items-center gap-3">
          <span className="racing-slash" />
          <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white">
            Verified Collector Reviews
          </h2>
        </div>

        {reviews.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[#303036] bg-[#141418] p-5 text-xs text-[#A1A1AA]">
            No verified buyer reviews yet for this model. Only collectors with delivered orders can publish reviews.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[#303036] bg-[#19191F] p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? "fill-amber-400 text-amber-400" : "text-zinc-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400">
                    Verified Purchase
                  </span>
                </div>
                {rev.title && (
                  <p className="mt-2 text-sm font-bold text-white">{rev.title}</p>
                )}
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                  {rev.comment}
                </p>
                <p className="mt-2 text-[11px] text-[#A1A1AA]">
                  — {rev.author_name || "Collector"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[#303036] pt-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="racing-slash" />
            <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white">
              You May Also Collect
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
