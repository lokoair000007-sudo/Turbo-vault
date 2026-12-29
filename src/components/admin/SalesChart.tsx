"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

export function SalesChart({ data }: { data: MonthlyRevenuePoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-[#303036] bg-[#09090B] text-xs text-[#A1A1AA]">
        Revenue chart populates automatically as confirmed orders arrive.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E51C23" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#E51C23" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#29292F" />
          <XAxis dataKey="month" stroke="#A1A1AA" fontSize={11} />
          <YAxis stroke="#A1A1AA" fontSize={11} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#141418",
              borderColor: "#303036",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#fff",
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#E51C23"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#revGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
