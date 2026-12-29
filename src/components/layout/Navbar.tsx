"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { GpsLocationButton } from "@/components/location/GpsLocationButton";
import { useStore } from "@/components/providers/StoreProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  {
    href: "/hot-wheels",
    label: "Hot Wheels",
    children: [
      { href: "/hot-wheels", label: "All Hot Wheels" },
      { href: "/shop?category=premium-collection", label: "Car Culture & Premium" },
      { href: "/shop?category=limited-edition", label: "Limited Edition" },
    ],
  },
  {
    href: "/majorette",
    label: "Majorette & Other",
    children: [
      { href: "/majorette", label: "All Majorette & Other" },
      { href: "/shop?brand=Majorette&sort=newest", label: "Racing & Deluxe" },
      { href: "/shop?brand=Other&sort=newest", label: "Other Brands" },
    ],
  },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/offers", label: "Offers" },
];

export function Navbar({ storeName = "Turbo Vault" }: { storeName?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistIds, setCartOpen, userId, profile, signOut } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setAccountOpen(false);
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  // Hide storefront navbar inside /admin (admin has its own dedicated shell)
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-[#09090B]/92 backdrop-blur-md border-b border-[#303036]/80 shadow-[0_8px_30px_rgba(0,0,0,0.65)]"
          : "bg-[#09090B]/75 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile hamburger + Brand Logo */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#303036] bg-[#141418] text-white hover:border-[#E51C23] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <BrandLogo storeName={storeName} compact />
        </div>

        {/* Center: Desktop Links */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-5 whitespace-nowrap">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            if (item.children) {
              return (
                <div key={item.href} className="group relative py-2 shrink-0">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium transition-colors ${
                      active ? "text-[#E51C23]" : "text-zinc-200 hover:text-white"
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 text-[#A1A1AA] transition-transform group-hover:rotate-180" />
                  </Link>
                  <div className="pointer-events-none absolute left-0 top-full w-52 pt-1 opacity-0 translate-y-1 transition-all duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0">
                    <div className="rounded-xl border border-[#303036] bg-[#141418] p-1.5 shadow-2xl">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-[#19191F] hover:text-white"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors ${
                  active ? "text-[#E51C23]" : "text-zinc-200 hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-[#E51C23]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: GPS + Search + Wishlist + Cart + Account */}
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <div className="hidden xl:block">
            <GpsLocationButton
              compact
              onLocationDetected={(addr) => {
                try {
                  localStorage.setItem("turbovault_gps_city", addr.formatted);
                } catch {
                  // ignore storage errors
                }
              }}
            />
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center rounded-full border border-[#303036] bg-[#141418] px-3 py-1.5 focus-within:border-[#E51C23] transition-colors"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cars..."
              aria-label="Search collectible cars"
              className="w-28 lg:w-32 xl:w-36 bg-transparent text-xs text-white placeholder-[#A1A1AA] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="text-[#A1A1AA] hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Toggle search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#303036] bg-[#141418] text-zinc-200 hover:border-[#E51C23] hover:text-white md:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#303036] bg-[#141418] text-zinc-200 hover:border-[#E51C23] hover:text-white transition-colors"
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E51C23] px-1 text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#303036] bg-[#141418] text-zinc-200 hover:border-[#E51C23] hover:text-white transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E51C23] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {/* Account Menu */}
          <div className="relative">
            {userId ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-label="Account menu"
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-[#303036] bg-[#141418] px-2.5 text-xs font-medium text-white hover:border-[#E51C23] cursor-pointer"
                >
                  <User className="h-4 w-4 text-[#E51C23]" />
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {profile?.full_name?.split(" ")[0] || "Account"}
                  </span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#303036] bg-[#141418] p-1.5 shadow-2xl z-50">
                    <div className="border-b border-[#303036] px-3 py-2 mb-1">
                      <p className="text-xs font-semibold text-white truncate">
                        {profile?.full_name || "Collector"}
                      </p>
                      <p className="text-[11px] text-[#A1A1AA] truncate">
                        {profile?.email || ""}
                      </p>
                    </div>
                    {profile?.role === "admin" && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#E51C23] hover:bg-[#19191F]"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Owner Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/account"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-[#19191F]"
                    >
                      <User className="h-3.5 w-3.5" />
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-[#19191F]"
                    >
                      <Package className="h-3.5 w-3.5" />
                      Orders & Tracking
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-400 hover:bg-[#19191F] hover:text-white cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#303036] bg-[#141418] px-3 text-xs font-medium text-zinc-200 hover:border-[#E51C23] hover:text-white transition-colors"
              >
                <User className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-[#303036] bg-[#141418] px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Hot Wheels, Majorette, Skyline..."
              className="flex-1 rounded-lg border border-[#303036] bg-[#09090B] px-3 py-2 text-sm text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#E51C23] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
            >
              Go
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#303036] bg-[#09090B] p-5">
            <div className="flex items-center justify-between border-b border-[#303036] pb-4">
              <BrandLogo storeName={storeName} compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[#E51C23]/15 text-[#E51C23]"
                        : "text-zinc-200 hover:bg-[#19191F]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-auto border-t border-[#303036] pt-4 space-y-2">
              <Link
                href="/track-order"
                className="block rounded-lg border border-[#303036] px-3 py-2 text-center text-xs font-semibold text-zinc-200 hover:border-[#E51C23]"
              >
                Track Order
              </Link>
              <Link
                href={userId ? "/account" : "/login"}
                className="block rounded-lg bg-[#E51C23] px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white"
              >
                {userId ? "My Account" : "Login / Sign Up"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
