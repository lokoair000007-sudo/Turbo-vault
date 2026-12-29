import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

const FOOTER_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/reviews", label: "Reviews" },
  { href: "/shop", label: "Shop" },
  { href: "/track-order", label: "Track Order" },
  { href: "/policies/shipping", label: "Shipping Policy" },
  { href: "/policies/returns", label: "Returns Policy" },
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/policies/terms", label: "Terms & Conditions" },
];

export function Footer({
  storeName = "Turbo Vault",
  tagline = "Drive Your Passion",
}: {
  storeName?: string;
  tagline?: string;
}) {
  return (
    <footer className="relative overflow-hidden border-t border-[#303036] bg-[#09090B]">
      {/* Subtle racing checkered corner accent */}
      <div className="pointer-events-none absolute bottom-0 right-0 h-16 w-64 checkered-accent opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <BrandLogo storeName={storeName} tagline={tagline} showTagline />

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-[#A1A1AA]">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 rounded-md border border-[#303036] bg-[#141418] px-3 py-1.5 text-xs font-semibold text-zinc-200">
              <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
              Razorpay
            </div>
            <div className="flex items-center gap-1.5 rounded-md border border-[#303036] bg-[#141418] px-3 py-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Secure Payments
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#303036]/70 pt-6 text-xs text-[#A1A1AA] sm:flex-row">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <p>Authentic Hot Wheels & Majorette Collectibles · Shipped Across India</p>
        </div>
      </div>
    </footer>
  );
}
