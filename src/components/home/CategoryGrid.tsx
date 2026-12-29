"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Crown, Sparkles } from "lucide-react";
import type { Category } from "@/types/database";

const CATEGORY_HREFS: Record<string, string> = {
  "hot-wheels": "/hot-wheels",
  majorette: "/majorette",
  "premium-collection": "/shop?category=premium-collection",
  "limited-edition": "/shop?category=limited-edition",
};

interface BrandTheme {
  accentHex: string;
  glowRgba: string;
  borderHover: string;
  titleHover: string;
  gradientOverlay: string;
  sweepColor: string;
  ringActive: string;
}

const BRAND_THEMES: Record<string, BrandTheme> = {
  "hot-wheels": {
    accentHex: "#FF5500",
    glowRgba: "rgba(255, 85, 0, 0.38)",
    borderHover: "hover:border-[#FF5500]",
    titleHover: "group-hover:text-[#FF7A00]",
    gradientOverlay:
      "from-[#2b0900]/95 via-[#FF4500]/20 to-transparent",
    sweepColor: "via-[#FFC700]/30",
    ringActive: "border-[#FF5500] shadow-[0_0_32px_rgba(255,85,0,0.45)]",
  },
  majorette: {
    accentHex: "#0084FF",
    glowRgba: "rgba(0, 132, 255, 0.38)",
    borderHover: "hover:border-[#0084FF]",
    titleHover: "group-hover:text-[#38BDF8]",
    gradientOverlay:
      "from-[#001733]/95 via-[#0066CC]/22 to-transparent",
    sweepColor: "via-[#38BDF8]/30",
    ringActive: "border-[#0084FF] shadow-[0_0_32px_rgba(0,132,255,0.45)]",
  },
  "premium-collection": {
    accentHex: "#E4E4E7",
    glowRgba: "rgba(228, 228, 231, 0.25)",
    borderHover: "hover:border-zinc-300",
    titleHover: "group-hover:text-zinc-200",
    gradientOverlay:
      "from-[#09090B]/95 via-zinc-500/15 to-transparent",
    sweepColor: "via-white/25",
    ringActive: "border-zinc-200 shadow-[0_0_28px_rgba(228,228,231,0.3)]",
  },
  "limited-edition": {
    accentHex: "#F59E0B",
    glowRgba: "rgba(245, 158, 11, 0.38)",
    borderHover: "hover:border-amber-400",
    titleHover: "group-hover:text-amber-300",
    gradientOverlay:
      "from-[#1f1200]/95 via-purple-600/20 to-transparent",
    sweepColor: "via-amber-300/30",
    ringActive: "border-amber-400 shadow-[0_0_32px_rgba(245,158,11,0.42)]",
  },
};

function BrandBadgeLogo({ slug }: { slug: string }) {
  if (slug === "hot-wheels") {
    return (
      <div className="relative h-11 w-28 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-1">
        <Image
          src="/images/categories/hot-wheels-logo.png"
          alt="Hot Wheels"
          fill
          sizes="112px"
          className="object-contain object-left drop-shadow-[0_4px_14px_rgba(255,85,0,0.6)]"
        />
      </div>
    );
  }

  if (slug === "majorette") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-md border border-[#0084FF]/60 bg-gradient-to-r from-[#0052B4] via-[#0077FF] to-[#E51C23] px-2.5 py-1 shadow-[0_4px_14px_rgba(0,119,255,0.4)] transition-transform duration-300 group-hover:scale-105">
        {/* Stylized Motorsport Shield/Wheel */}
        <svg
          className="h-4 w-4 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M7 16L10.2 8l1.8 4.5L13.8 8 17 16" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-display text-xs font-extrabold italic uppercase tracking-wider text-white">
          Majorette &amp; Other
        </span>
      </div>
    );
  }

  if (slug === "premium-collection") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-zinc-900/90 px-2.5 py-1 text-zinc-100 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
        <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
        <span className="font-display text-[11px] font-extrabold italic uppercase tracking-wider">
          Car Culture
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-amber-400 to-yellow-300 px-2.5 py-1 text-[#09090B] shadow-[0_4px_14px_rgba(245,158,11,0.35)] transition-transform duration-300 group-hover:scale-105">
      <Crown className="h-3.5 w-3.5 fill-[#09090B]" />
      <span className="font-display text-[11px] font-extrabold italic uppercase tracking-wider">
        Crown Vault
      </span>
    </div>
  );
}

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [clickedSlug, setClickedSlug] = useState<string | null>(null);

  const activeTheme =
    (activeSlug && BRAND_THEMES[activeSlug]) || BRAND_THEMES["hot-wheels"];
  const slashColor = activeSlug ? activeTheme.accentHex : "#E51C23";

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-block h-[22px] w-[5px] -skew-x-[18deg] rounded-[1px] transition-all duration-300"
            style={{
              backgroundColor: slashColor,
              boxShadow: activeSlug ? `0 0 14px ${slashColor}` : "none",
            }}
          />
          <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl transition-colors duration-300">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] transition-colors hover:text-white"
        >
          View All Categories
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => {
          const href = CATEGORY_HREFS[cat.slug] || `/shop?category=${cat.slug}`;
          const displayName = cat.name;
          const theme =
            BRAND_THEMES[cat.slug] || BRAND_THEMES["premium-collection"];
          const isClicked = clickedSlug === cat.slug;

          return (
            <Link
              key={cat.id}
              href={href}
              onMouseEnter={() => setActiveSlug(cat.slug)}
              onMouseLeave={() => setActiveSlug(null)}
              onFocus={() => setActiveSlug(cat.slug)}
              onBlur={() => setActiveSlug(null)}
              onClick={() => setClickedSlug(cat.slug)}
              className={`group relative h-48 overflow-hidden rounded-xl border bg-[#19191F] transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.98] ${
                isClicked ? theme.ringActive : `border-[#303036] ${theme.borderHover}`
              }`}
              style={{
                boxShadow:
                  activeSlug === cat.slug
                    ? `0 14px 36px ${theme.glowRgba}`
                    : undefined,
              }}
            >
              {/* Background Category Image */}
              <Image
                src={cat.image_url || "/images/categories/hot-wheels.jpg"}
                alt={displayName}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
              />

              {/* Brand-Color Gradient Tint on Hover/Click */}
              <div
                className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-300 ${
                  isClicked ? "opacity-100" : "opacity-80 group-hover:opacity-100"
                } ${theme.gradientOverlay}`}
              />

              {/* Subtle Bottom Dark Readability Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/30 to-transparent" />

              {/* Glossy Speed Sweep Animation */}
              <div
                className={`animate-speed-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent ${theme.sweepColor} to-transparent opacity-0`}
              />

              {/* Brand Logo Badge */}
              <div className="relative z-10 p-3.5">
                <BrandBadgeLogo slug={cat.slug} />
              </div>

              {/* Title + CTA */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                <h3
                  className={`text-lg font-extrabold tracking-tight text-white transition-colors duration-300 ${theme.titleHover}`}
                >
                  {displayName}
                </h3>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#A1A1AA] transition-colors duration-300 group-hover:text-white">
                  Explore Now
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
