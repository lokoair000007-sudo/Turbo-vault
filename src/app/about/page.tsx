import Link from "next/link";
import { Award, PackageCheck, ShieldCheck, Truck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="racing-slash" />
        <h1 className="font-display text-4xl font-extrabold italic uppercase tracking-wide text-white">
          Our Story
        </h1>
      </div>
      <p className="mt-4 text-base leading-relaxed text-zinc-300">
        Turbo Vault was built by Indian die-cast enthusiasts who got tired of bent blister cards,
        uncertain authenticity, and flimsy courier envelopes. We operate as a dedicated single-owner
        specialty shop focused purely on genuine Hot Wheels and Majorette collectibles.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {[
          {
            icon: Award,
            title: "Curated Authenticity",
            desc: "Every casting is sourced through authorized distributors and inspected before entering our vault.",
          },
          {
            icon: PackageCheck,
            title: "Collector-Grade Packing",
            desc: "Bubble-wrapped individually and shipped inside rigid 5-ply corrugated boxes so cards arrive mint.",
          },
          {
            icon: ShieldCheck,
            title: "Verified Razorpay Checkout",
            desc: "Pay safely with UPI, Debit/Credit Cards, or NetBanking with server-side signature verification.",
          },
          {
            icon: Truck,
            title: "Live Order Tracking",
            desc: "Track every milestone from Order Placed and Packed to Out for Delivery inside your account.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#303036] bg-[#141418] p-6"
            >
              <Icon className="h-6 w-6 text-[#E51C23]" />
              <h2 className="mt-3 text-base font-bold text-white">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10">
        <Link
          href="/shop"
          className="inline-flex items-center rounded-lg bg-[#E51C23] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32]"
        >
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}
