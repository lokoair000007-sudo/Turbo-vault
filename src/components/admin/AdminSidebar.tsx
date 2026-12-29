"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Car,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Settings,
  Tag,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products & Stock", icon: Car },
  { href: "/admin/appearance", label: "Hero & Categories", icon: ImageIcon },
  { href: "/admin/orders", label: "Orders & Tracking", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export function AdminSidebar({ ownerEmail }: { ownerEmail?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-[#303036] bg-[#141418] lg:w-64 lg:border-b-0 lg:border-r lg:min-h-screen">
      <div className="flex flex-col p-5">
        <div className="flex items-center justify-between lg:block">
          <BrandLogo storeName="TURBO VAULT" compact />
          <span className="mt-1 inline-block rounded bg-[#E51C23]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#E51C23]">
            Owner Portal
          </span>
        </div>

        {ownerEmail && (
          <p className="mt-3 hidden truncate text-[11px] text-[#A1A1AA] lg:block">
            Signed in as {ownerEmail}
          </p>
        )}

        <nav className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#E51C23] text-white shadow-[0_4px_14px_rgba(229,28,35,0.35)]"
                    : "text-zinc-300 hover:bg-[#19191F] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 hidden border-t border-[#303036] pt-4 lg:block">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>
      </div>
    </aside>
  );
}
