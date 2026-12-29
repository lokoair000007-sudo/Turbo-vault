import { Gem, ShieldCheck, Truck } from "lucide-react";

const ITEMS = [
  {
    icon: Gem,
    title: "Exclusive Collectibles",
    subtitle: "Authentic Hot Wheels & Majorette castings",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    subtitle: "Razorpay verified UPI, Cards & NetBanking",
  },
  {
    icon: Truck,
    title: "Safe Delivery & Order Tracking",
    subtitle: "Crush-proof packaging & live shipment timeline",
  },
];

export function TrustBar() {
  return (
    <section className="border-y border-[#303036] bg-[#141418]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#303036] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-center justify-center gap-3 py-4 sm:py-5 px-3"
            >
              <Icon className="h-5 w-5 shrink-0 text-white" />
              <div className="text-left">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-[11px] text-[#A1A1AA] hidden md:block">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
