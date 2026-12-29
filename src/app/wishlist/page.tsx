"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/shop/ProductCard";

export default function WishlistPage() {
  const { wishlistProducts } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3 border-b border-[#303036] pb-5">
        <span className="racing-slash" />
        <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
          Saved Wishlist ({wishlistProducts.length})
        </h1>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#303036] bg-[#141418] p-14 text-center">
          <Heart className="h-10 w-10 text-[#E51C23]" />
          <h2 className="mt-4 text-lg font-bold text-white">No saved cars yet</h2>
          <p className="mt-1 max-w-sm text-xs text-[#A1A1AA]">
            Tap the heart icon on any Hot Wheels or Majorette listing to bookmark it for your next haul.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
          >
            Browse Showroom
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
