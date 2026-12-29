export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-64 w-full animate-pulse rounded-2xl bg-[#141418] border border-[#303036]" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-xl border border-[#303036] bg-[#19191F]"
          />
        ))}
      </div>
    </div>
  );
}
