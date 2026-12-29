"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Heart,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatInr,
  getDiscountedPriceInr,
  getPrimaryImage,
} from "@/lib/pricing";

export function StoreOverlays() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotalInr,
    updateCartQty,
    removeFromCart,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    toasts,
    dismissToast,
  } = useStore();

  return (
    <>
      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#303036] bg-[#09090B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#303036] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#E51C23]" />
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  Your Garage Cart
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#19191F] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#303036] bg-[#141418]">
                  <ShoppingCart className="h-7 w-7 text-[#A1A1AA]" />
                </div>
                <p className="mt-4 text-base font-semibold text-white">
                  Your garage is empty
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Add iconic Hot Wheels and Majorette castings to get started.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setCartOpen(false)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto divide-y divide-[#303036]/60 px-5">
                  {cart.map(({ product, quantity }) => {
                    const unit = getDiscountedPriceInr(
                      product.price_inr,
                      product.discount_percent
                    );
                    return (
                      <div key={product.id} className="flex gap-3.5 py-4">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#303036] bg-[#141418]"
                        >
                          <Image
                            src={getPrimaryImage(product)}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/product/${product.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="line-clamp-2 text-xs font-semibold text-white hover:text-[#E51C23]"
                              >
                                {product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(product.id)}
                                aria-label="Remove item"
                                className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                              {product.brand} · {formatInr(unit)} each
                            </p>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-[#303036] bg-[#141418]">
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, quantity - 1)}
                                aria-label="Decrease quantity"
                                className="px-2 py-1 text-zinc-300 hover:text-white cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2.5 text-xs font-semibold tabular-nums text-white">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, quantity + 1)}
                                aria-label="Increase quantity"
                                className="px-2 py-1 text-zinc-300 hover:text-white cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-bold tabular-nums text-white">
                              {formatInr(unit * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[#303036] bg-[#141418] p-5 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A1A1AA]">Estimated Subtotal</span>
                    <span className="font-bold tabular-nums text-white">
                      {formatInr(cartSubtotalInr)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A1A1AA]">
                    Free shipping on orders above ₹1,499. Final totals verified at checkout.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <Link
                      href="/cart"
                      onClick={() => setCartOpen(false)}
                      className="rounded-lg border border-[#303036] bg-[#19191F] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white hover:border-white"
                    >
                      View Cart
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={() => setCartOpen(false)}
                      className="rounded-lg bg-[#E51C23] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setQuickViewProduct(null)}
          />
          <div className="relative z-10 grid w-full max-w-2xl overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] shadow-2xl md:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-20 rounded-full border border-[#303036] bg-[#09090B]/80 p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-square bg-[#09090B]">
              <Image
                src={getPrimaryImage(quickViewProduct)}
                alt={quickViewProduct.name}
                fill
                sizes="(max-width: 768px) 100vw, 340px"
                className="object-contain p-3"
              />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E51C23]">
                  <span>{quickViewProduct.brand}</span>
                  <span>·</span>
                  <span className="text-[#A1A1AA]">{quickViewProduct.scale}</span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-wide text-white">
                  {quickViewProduct.name}
                </h3>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  SKU: {quickViewProduct.sku} · {quickViewProduct.condition}
                </p>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="text-2xl font-extrabold tabular-nums text-white">
                    {formatInr(
                      getDiscountedPriceInr(
                        quickViewProduct.price_inr,
                        quickViewProduct.discount_percent
                      )
                    )}
                  </span>
                  {quickViewProduct.discount_percent > 0 && (
                    <>
                      <span className="text-sm text-[#A1A1AA] line-through">
                        {formatInr(quickViewProduct.price_inr)}
                      </span>
                      <span className="rounded bg-[#E51C23] px-2 py-0.5 text-[11px] font-bold text-white">
                        {quickViewProduct.discount_percent}% OFF
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-zinc-300">
                  {quickViewProduct.description}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={quickViewProduct.stock_qty <= 0}
                    onClick={() => {
                      addToCart(quickViewProduct, 1);
                      setQuickViewProduct(null);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E51C23] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32] disabled:bg-zinc-700 cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {quickViewProduct.stock_qty > 0 ? "Add to Cart" : "Sold Out"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct)}
                    aria-label="Toggle wishlist"
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer ${
                      isInWishlist(quickViewProduct.id)
                        ? "border-[#E51C23] bg-[#E51C23]/15 text-[#E51C23]"
                        : "border-[#303036] bg-[#19191F] text-zinc-300 hover:border-white"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isInWishlist(quickViewProduct.id) ? "fill-[#E51C23]" : ""
                      }`}
                    />
                  </button>
                </div>
                <Link
                  href={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="block w-full rounded-lg border border-[#303036] py-2 text-center text-xs font-semibold text-zinc-200 hover:border-white"
                >
                  View Full Specs & Gallery
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#303036] bg-[#141418]/95 p-3.5 shadow-2xl backdrop-blur-md"
          >
            {toast.variant === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E51C23]" />
            ) : toast.variant === "info" ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <div className="flex-1">
              <p className="text-xs font-bold text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-[#A1A1AA]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
