"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "@/lib/utils";
import { formatMoney } from "@/data/currencies";

const USER_ACTIVITY_SERIES = [
  { dayLabel: "W1", balanceUsd: 6200 },
  { dayLabel: "W2", balanceUsd: 9700 },
  { dayLabel: "W3", balanceUsd: 8450 },
  { dayLabel: "W4", balanceUsd: 14850 },
];

export function WalletBalanceChart({ currentUsd }: { currentUsd: number }) {
  const series = [
    ...USER_ACTIVITY_SERIES.slice(0, 3),
    { dayLabel: "Now", balanceUsd: currentUsd },
  ];

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" vertical={false} />
          <XAxis
            dataKey="dayLabel"
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={{ stroke: "#d2dae4" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={62}
            tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
          />
          <Tooltip
            formatter={(val) => [formatMoney(Number(val ?? 0), "USD"), "USD Balance"]}
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid #e3e8ee",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="balanceUsd"
            stroke="#0066ff"
            strokeWidth={2.5}
            fill="#0066ff"
            fillOpacity={0.12}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AdminPlatformCharts({
  monthlySeries,
  countrySeries,
}: {
  monthlySeries: Array<{ monthLabel: string; volumeUsd: number; activeUsers: number }>;
  countrySeries: Array<{ countryCode: string; countryName: string; userCount: number }>;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 rounded-xl border border-[#e3e8ee] bg-white p-5 sm:p-6 space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#0a2540]">
            Simulated Platform User Growth (25k+ Target)
          </h3>
          <p className="text-xs text-[#697386]">
            Demo monthly active account projection across UAE &amp; international corridors
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" vertical={false} />
              <XAxis dataKey="monthLabel" tick={{ fill: "#697386", fontSize: 12 }} tickLine={false} />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={50}
                tickFormatter={(v) => `${(Number(v) / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val) => [formatNumber(Number(val ?? 0)), "Users (Simulated)"]}
                contentStyle={{ borderRadius: "10px", border: "1px solid #e3e8ee", fontSize: "12px" }}
              />
              <Area
                type="monotone"
                dataKey="activeUsers"
                stroke="#0a2540"
                strokeWidth={2.2}
                fill="#0066ff"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-[#e3e8ee] bg-white p-5 sm:p-6 space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#0a2540]">
            Users by Country (Simulated)
          </h3>
          <p className="text-xs text-[#697386]">Primary regional footprint across 7 hubs</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={countrySeries} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ee" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#697386", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="countryCode"
                width={38}
                tick={{ fill: "#0a2540", fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val) => [formatNumber(Number(val ?? 0)), "Simulated Users"]}
                contentStyle={{ borderRadius: "10px", border: "1px solid #e3e8ee", fontSize: "12px" }}
              />
              <Bar dataKey="userCount" fill="#0066ff" radius={[0, 6, 6, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

