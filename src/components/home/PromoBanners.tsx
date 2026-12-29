import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PromoBanners() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Collector's Corner (wider) */}
        <div className="group relative min-h-[240px] overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] lg:col-span-7">
          <Image
            src="/images/promos/collectors-corner.jpg"
            alt="Collector's Corner"
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/70 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-center p-7 sm:p-9 max-w-md">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#E51C23]">
              Curated Vault Drops
            </span>
            <h3 className="mt-1 font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-4xl">
              Collector&apos;s Corner
            </h3>
            <p className="mt-2 text-sm text-zinc-300">
              Rare finds. Legendary models. Collect the cars you love.
            </p>
            <div className="mt-5">
              <Link
                href="/shop?category=limited-edition"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#FF2B32]"
              >
                Explore Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Special Offers */}
        <div className="group relative min-h-[240px] overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] lg:col-span-5">
          <Image
            src="/images/promos/special-offers.jpg"
            alt="Special Offers"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2D080C]/95 via-[#09090B]/75 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-center p-7 sm:p-9 max-w-xs">
            <h3 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-4xl">
              Special Offers
            </h3>
            <p className="mt-2 text-sm font-medium text-zinc-200">
              Discover deals up to{" "}
              <span className="font-display text-2xl font-extrabold text-amber-400">
                25% OFF
              </span>{" "}
              on selected castings.
            </p>
            <div className="mt-5">
              <Link
                href="/offers"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#FF2B32]"
              >
                Shop Deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
