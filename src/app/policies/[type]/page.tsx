import { notFound } from "next/navigation";
import { getStoreSettings } from "@/lib/catalog-service";

const TITLES: Record<string, string> = {
  shipping: "Shipping Policy",
  returns: "Returns & Replacement Policy",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const title = TITLES[type];
  if (!title) notFound();

  const settings = await getStoreSettings();
  const body = settings.policies[type] || "";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="racing-slash" />
        <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-4xl">
          {title}
        </h1>
      </div>
      <div className="mt-6 rounded-2xl border border-[#303036] bg-[#141418] p-6 sm:p-8 text-sm leading-relaxed text-zinc-300 space-y-4">
        <p>{body}</p>
        <p className="text-xs text-[#A1A1AA]">
          Store: {settings.store_name} · Contact: {settings.support_email} · {settings.support_phone}
        </p>
      </div>
    </div>
  );
}
