import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";
import type { OrderStatus, OrderStatusHistoryEntry } from "@/types/database";

const STANDARD_STEPS: OrderStatus[] = [
  "Order Placed",
  "Payment Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const EXCEPTION_STATUSES: OrderStatus[] = [
  "Payment Failed",
  "Cancelled",
  "Refund Requested",
  "Refunded",
];

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const isException = EXCEPTION_STATUSES.includes(status);
  const isDelivered = status === "Delivered";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
        isDelivered
          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/40"
          : isException
          ? "bg-red-500/15 text-red-400 border border-red-500/40"
          : "bg-amber-500/15 text-amber-300 border border-amber-500/40"
      }`}
    >
      {status}
    </span>
  );
}

export function OrderTimeline({
  currentStatus,
  history = [],
}: {
  currentStatus: OrderStatus;
  history?: OrderStatusHistoryEntry[];
}) {
  const isException = EXCEPTION_STATUSES.includes(currentStatus);
  const currentStepIndex = STANDARD_STEPS.indexOf(currentStatus);

  const historyMap = new Map<string, OrderStatusHistoryEntry>();
  for (const h of history) {
    historyMap.set(h.status, h);
  }

  return (
    <div className="space-y-4">
      {isException && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="text-sm font-bold text-red-300">{currentStatus}</p>
            <p className="text-xs text-red-200/80">
              {historyMap.get(currentStatus)?.notes ||
                "See order activity log below for details."}
            </p>
          </div>
        </div>
      )}

      <div className="relative space-y-0 pl-2">
        {STANDARD_STEPS.map((step, idx) => {
          const entry = historyMap.get(step);
          const completed = !isException && currentStepIndex >= idx;
          const isCurrent = !isException && currentStepIndex === idx;

          return (
            <div key={step} className="relative flex gap-4 pb-6 last:pb-0">
              {idx < STANDARD_STEPS.length - 1 && (
                <span
                  className={`absolute left-[11px] top-6 h-full w-0.5 ${
                    !isException && currentStepIndex > idx
                      ? "bg-[#E51C23]"
                      : "bg-[#303036]"
                  }`}
                />
              )}

              <div className="relative z-10 mt-0.5 shrink-0">
                {completed ? (
                  <CheckCircle2
                    className={`h-6 w-6 ${
                      isCurrent ? "text-[#E51C23]" : "text-emerald-400"
                    } fill-[#09090B]`}
                  />
                ) : (
                  <Circle className="h-6 w-6 text-[#303036] fill-[#09090B]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={`text-xs font-extrabold uppercase tracking-wider ${
                      completed ? "text-white" : "text-[#A1A1AA]"
                    }`}
                  >
                    {step}
                  </p>
                  {entry && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                      <Clock className="h-3 w-3" />
                      {new Date(entry.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  )}
                </div>
                {entry?.notes && (
                  <p className="mt-0.5 text-xs text-zinc-400">{entry.notes}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
