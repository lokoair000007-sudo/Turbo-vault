"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E51C23]/40 bg-[#E51C23]/10 text-[#E51C23]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-wide text-white">
        Pit Stop Required
      </h2>
      <p className="mt-2 text-sm text-[#A1A1AA]">
        Something unexpected occurred while loading this page. Try refreshing or head back to the showroom.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Retry
        </button>
        <Link
          href="/"
          className="rounded-lg border border-[#303036] bg-[#141418] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-white"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
