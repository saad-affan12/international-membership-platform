"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FlagIcon } from "@/components/ui/flag-icons";
import { PLATFORM_COUNTRY_SERIES } from "@/data/mock-wallet-data";
import { cn, formatNumber } from "@/lib/utils";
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
  const [chartMetric, setChartMetric] = useState<"users" | "volume">("users");
  const [footprintScope, setFootprintScope] = useState<"local" | "target">("local");

  const firstPoint = monthlySeries[0];
  const latestPoint = monthlySeries[monthlySeries.length - 1];
  const usersDeltaPct =
    firstPoint && latestPoint && firstPoint.activeUsers > 0
      ? (((latestPoint.activeUsers - firstPoint.activeUsers) / firstPoint.activeUsers) * 100).toFixed(1)
      : "0.0";
  const volumeDeltaPct =
    firstPoint && latestPoint && firstPoint.volumeUsd > 0
      ? (((latestPoint.volumeUsd - firstPoint.volumeUsd) / firstPoint.volumeUsd) * 100).toFixed(1)
      : "0.0";

  const displayedCountries =
    footprintScope === "local" ? countrySeries : PLATFORM_COUNTRY_SERIES;
  const totalCountryUsers = displayedCountries.reduce((sum, c) => sum + c.userCount, 0);
  const maxCountryUsers = Math.max(1, ...displayedCountries.map((c) => c.userCount));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Executive Growth Trajectory Card */}
      <div className="lg:col-span-7 rounded-2xl border border-[#e2e8f0] bg-white p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#f1f5f9] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#0a2540]">
                {chartMetric === "users"
                  ? "Simulated Platform User Growth"
                  : "Simulated Monthly Settlement Volume"}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                <TrendingUp className="h-3 w-3" />
                +{chartMetric === "users" ? usersDeltaPct : volumeDeltaPct}% vs {firstPoint?.monthLabel ?? "Jul"}
              </span>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0a2540] tabular-nums">
                {chartMetric === "users"
                  ? formatNumber(latestPoint?.activeUsers ?? 25420)
                  : `$${((latestPoint?.volumeUsd ?? 3780000) / 1_000_000).toFixed(2)}M`}
              </span>
              <span className="text-xs text-[#64748b]">
                {chartMetric === "users"
                  ? "25k+ international membership target (Simulated)"
                  : "Monthly USD corridor throughput (Simulated)"}
              </span>
            </div>
          </div>

          <div className="inline-flex self-start rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-1 text-xs">
            <button
              type="button"
              onClick={() => setChartMetric("users")}
              className={cn(
                "rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer",
                chartMetric === "users"
                  ? "bg-white text-[#0a2540] shadow-xs"
                  : "text-[#64748b] hover:text-[#0a2540]"
              )}
            >
              Users (25k+)
            </button>
            <button
              type="button"
              onClick={() => setChartMetric("volume")}
              className={cn(
                "rounded-lg px-3 py-1.5 font-semibold transition-all cursor-pointer",
                chartMetric === "volume"
                  ? "bg-white text-[#0a2540] shadow-xs"
                  : "text-[#64748b] hover:text-[#0a2540]"
              )}
            >
              USD Volume
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlySeries}
              margin={{ top: 10, right: 14, left: 0, bottom: 2 }}
            >
              <defs>
                <linearGradient id="adminGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0066ff" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#0066ff" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#eef2f6"
                vertical={false}
              />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
              />
              <YAxis
                domain={
                  chartMetric === "users" ? [18000, 26500] : [1500000, 4000000]
                }
                tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v) =>
                  chartMetric === "users"
                    ? `${Math.round(Number(v) / 1000)}k`
                    : `$${(Number(v) / 1_000_000).toFixed(1)}M`
                }
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as
                    | { monthLabel: string; volumeUsd: number; activeUsers: number }
                    | undefined;
                  if (!row) return null;
                  return (
                    <div className="rounded-xl border border-[#1e3a5f] bg-[#07192e] px-3.5 py-2.5 text-xs text-white shadow-xl space-y-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#60a5fa]">
                        {label} · Simulated Projection
                      </p>
                      <p className="font-mono font-bold">
                        {formatNumber(row.activeUsers)} active users
                      </p>
                      <p className="font-mono text-[11px] text-slate-300">
                        ${(row.volumeUsd / 1_000_000).toFixed(2)}M monthly USD
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey={chartMetric === "users" ? "activeUsers" : "volumeUsd"}
                stroke="#0066ff"
                strokeWidth={2.75}
                fill="url(#adminGrowthGrad)"
                dot={{
                  r: 4,
                  fill: "#ffffff",
                  stroke: "#0066ff",
                  strokeWidth: 2.25,
                }}
                activeDot={{
                  r: 6,
                  fill: "#0066ff",
                  stroke: "#ffffff",
                  strokeWidth: 2.5,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right: Executive Country Distribution Breakdown (Flags + Integer Counts + Animated Bars) */}
      <div className="lg:col-span-5 rounded-2xl border border-[#e2e8f0] bg-white p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#f1f5f9] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#0a2540]">
              Users by Country
            </h3>
            <p className="text-xs text-[#64748b]">
              {footprintScope === "local"
                ? `Live IndexedDB footprint (${totalCountryUsers} accounts)`
                : "Global 25k+ regional corridor target (Simulated)"}
            </p>
          </div>

          <div className="inline-flex self-start rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-1 text-[11px]">
            <button
              type="button"
              onClick={() => setFootprintScope("local")}
              className={cn(
                "rounded-lg px-2.5 py-1 font-semibold transition-all cursor-pointer",
                footprintScope === "local"
                  ? "bg-white text-[#0a2540] shadow-xs"
                  : "text-[#64748b] hover:text-[#0a2540]"
              )}
            >
              Local Demo
            </button>
            <button
              type="button"
              onClick={() => setFootprintScope("target")}
              className={cn(
                "rounded-lg px-2.5 py-1 font-semibold transition-all cursor-pointer",
                footprintScope === "target"
                  ? "bg-white text-[#0a2540] shadow-xs"
                  : "text-[#64748b] hover:text-[#0a2540]"
              )}
            >
              25k Target
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3.5">
          {displayedCountries.slice(0, 6).map((item, idx) => {
            const sharePct =
              totalCountryUsers > 0
                ? Math.round((item.userCount / totalCountryUsers) * 100)
                : 0;
            const barWidthPct = Math.max(
              10,
              Math.round((item.userCount / maxCountryUsers) * 100)
            );
            return (
              <div key={item.countryCode} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FlagIcon
                      countryCode={item.countryCode}
                      className="h-4 w-5.5 rounded-[3px] shadow-2xs shrink-0"
                    />
                    <span className="truncate font-semibold text-[#0a2540]">
                      {item.countryName}
                    </span>
                    <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#64748b]">
                      {item.countryCode}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
                    <span className="font-bold text-[#0a2540] tabular-nums">
                      {formatNumber(item.userCount)}
                    </span>
                    <span className="w-9 text-right text-[11px] font-medium text-[#64748b]">
                      {sharePct}%
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
                  <motion.div
                    key={`${footprintScope}-${item.countryCode}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${barWidthPct}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.04, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      idx === 0
                        ? "bg-[#0066ff]"
                        : idx === 1
                        ? "bg-[#2563eb]"
                        : "bg-[#60a5fa]"
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-[#f1f5f9] pt-3 text-[11px] text-[#64748b]">
          <span>Top Region: {displayedCountries[0]?.countryName ?? "UAE"}</span>
          <span className="font-mono font-semibold text-[#0a2540]">
            {displayedCountries.length} active regions
          </span>
        </div>
      </div>
    </div>
  );
}

