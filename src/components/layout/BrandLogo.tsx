import Link from "next/link";

interface BrandLogoProps {
  storeName?: string;
  tagline?: string;
  showTagline?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  storeName = "TURBO VAULT",
  tagline = "Drive Your Passion",
  showTagline = false,
  compact = false,
}: BrandLogoProps) {
  const parts = storeName.trim().split(/\s+/);
  const firstWord = parts[0] || "TURBO";
  const restWords = parts.slice(1).join(" ") || "VAULT";

  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 select-none focus:outline-none"
    >
      {/* Custom Motorsport Shield + Turbo Wheel SVG Emblem */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1F1F26] to-[#0B0B0E] p-[1px] shadow-[0_0_20px_rgba(229,28,35,0.32)] ring-1 ring-[#E51C23]/40 transition-all duration-300 group-hover:scale-105 group-hover:ring-[#FF4500] group-hover:shadow-[0_0_28px_rgba(255,69,0,0.55)]">
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[11px] bg-gradient-to-br from-[#E51C23] via-[#B81118] to-[#590509]">
          {/* Subtle diagonal shine */}
          <span className="pointer-events-none absolute -left-3 top-0 h-full w-4 -skew-x-[25deg] bg-white/25 transition-transform duration-500 group-hover:translate-x-12" />

          <svg
            viewBox="0 0 36 36"
            className="relative h-6 w-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:rotate-[18deg]"
            fill="none"
            aria-hidden="true"
          >
            {/* Outer alloy rim */}
            <circle
              cx="18"
              cy="18"
              r="13"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            {/* Inner racing ring */}
            <circle
              cx="18"
              cy="18"
              r="8.5"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            {/* 5-spoke turbine blades */}
            <path
              d="M18 5.5L20.5 14.5M29.8 14L21.5 18.2M25.4 28.4L18.5 21.5M10.6 28.4L17.5 21.5M6.2 14L14.5 18.2"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Center lock hub */}
            <circle cx="18" cy="18" r="3" fill="#09090B" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col leading-none whitespace-nowrap">
        <span
          className={`font-display font-extrabold italic uppercase tracking-wider text-white transition-colors duration-200 ${
            compact ? "text-lg" : "text-xl sm:text-2xl"
          }`}
        >
          {firstWord}{" "}
          <span className="bg-gradient-to-r from-[#E51C23] via-[#FF4500] to-[#FFC700] bg-clip-text text-transparent">
            {restWords}
          </span>
        </span>
        {showTagline ? (
          <span className="mt-0.5 text-[10px] font-medium italic tracking-[0.2em] text-[#A1A1AA]">
            {tagline}
          </span>
        ) : (
          <span className="mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA] transition-colors group-hover:text-zinc-200">
            Die-Cast Vault
          </span>
        )}
      </div>
    </Link>
  );
}
