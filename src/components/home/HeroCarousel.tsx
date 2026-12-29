"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { HeroSlide } from "@/types/database";

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const activeSlides = (slides || []).filter((s) => s.is_active !== false);
  const [index, setIndex] = useState(0);

  const safeIndex =
    activeSlides.length > 0 ? index % activeSlides.length : 0;

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  if (activeSlides.length === 0) {
    return (
      <section className="flex min-h-[380px] w-full flex-col items-center justify-center bg-[#09090B] px-4 text-center border-b border-[#303036]">
        <h1 className="font-display text-4xl font-extrabold italic uppercase text-white sm:text-5xl">
          Small Cars. <span className="text-[#E51C23]">Big Passion.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#A1A1AA]">
          No active hero banners are published yet. Enable or add a slide in Owner Admin → Hero &amp; Categories.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
        >
          Explore Collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const slide = activeSlides[safeIndex];

  return (
    <section className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] w-full overflow-hidden bg-[#09090B]">
      {/* Background Studio Image */}
      {activeSlides.map((item, idx) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === safeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Image
            src={item.image}
            alt={`${item.line1} ${item.line2}`}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center sm:object-right"
          />
        </div>
      ))}

      {/* Cinematic Dark Vignette + Crimson Showroom Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/50" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E51C23]/40 bg-[#E51C23]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#E51C23]">
            Authentic 1:64 Die-Cast Vault
          </div>

          <h1 className="font-display text-5xl font-extrabold italic uppercase leading-[0.94] tracking-tight text-white sm:text-6xl lg:text-7xl">
            <span className="block">{slide.line1}</span>
            <span className="block text-[#E51C23] drop-shadow-[0_4px_24px_rgba(229,28,35,0.4)]">
              {slide.line2}
            </span>
          </h1>

          <p className="mt-4 text-lg font-medium italic text-zinc-100 sm:text-xl">
            {slide.subtitle}
          </p>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {slide.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href={slide.ctaHref || "/shop"}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_6px_24px_rgba(229,28,35,0.45)] transition-all hover:bg-[#FF2B32] hover:translate-y-[-1px]"
            >
              {slide.ctaLabel || "Explore Collection"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#09090B]/60 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/10"
            >
              Our Story
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/50">
                <Play className="h-2.5 w-2.5 fill-white" />
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom-right Carousel Counter */}
        {activeSlides.length > 1 && (
          <div className="mt-10 flex items-center justify-end gap-3 lg:mt-0 lg:absolute lg:bottom-8 lg:right-8">
            <span className="text-xs font-semibold tabular-nums text-[#A1A1AA]">
              <span className="text-white">{safeIndex + 1}</span> / {activeSlides.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setIndex(
                    (prev) => (prev - 1 + activeSlides.length) % activeSlides.length
                  )
                }
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#303036] bg-[#141418]/80 text-zinc-200 hover:border-[#E51C23] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev + 1) % activeSlides.length)
                }
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#303036] bg-[#141418]/80 text-zinc-200 hover:border-[#E51C23] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
