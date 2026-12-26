"use client";

import { useState } from "react";
import type { SalesPoint } from "@/types";
import { formatPrice } from "@/lib/format";

interface Props {
  days: 7 | 30;
  onDaysChange: (d: 7 | 30) => void;
  periodRevenue: number;
  periodOrders: number;
  avgOrderValue: number;
  data: SalesPoint[];
}

export default function SalesChart({
  days,
  onDaysChange,
  periodRevenue,
  periodOrders,
  avgOrderValue,
  data,
}: Props) {
  const [hovered, setHovered] = useState<SalesPoint | null>(null);
  const maxRev = Math.max(1000, ...data.map((d) => d.revenue));

  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">Sales Analytics</p>
          <h2 className="mt-0.5 font-serif text-2xl font-semibold text-brand-700">
            Revenue &amp; Orders (Last {days} Days)
          </h2>
        </div>

        <div className="flex rounded-xl bg-brand-50 p-1 text-xs font-semibold">
          {([7, 30] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDaysChange(d)}
              className={`rounded-lg px-3.5 py-1.5 transition ${
                days === d ? "bg-brand-700 text-white shadow-xs" : "text-brand-700/75 hover:text-brand-700"
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* Period Summary Pills */}
      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="min-w-0 rounded-xl bg-brand-50/70 p-2.5 sm:p-3">
          <p className="truncate text-[10px] text-foreground/60 sm:text-[11px]">Period Revenue</p>
          <p className="mt-0.5 truncate font-serif text-base font-semibold text-brand-700 sm:text-2xl">
            {formatPrice(periodRevenue)}
          </p>
        </div>
        <div className="min-w-0 rounded-xl bg-brand-50/70 p-2.5 sm:p-3">
          <p className="truncate text-[10px] text-foreground/60 sm:text-[11px]">Orders</p>
          <p className="mt-0.5 truncate font-serif text-base font-semibold text-brand-700 sm:text-2xl">{periodOrders}</p>
        </div>
        <div className="min-w-0 rounded-xl bg-brand-50/70 p-2.5 sm:p-3">
          <p className="truncate text-[10px] text-foreground/60 sm:text-[11px]">Avg. Order</p>
          <p className="mt-0.5 truncate font-serif text-base font-semibold text-brand-700 sm:text-2xl">
            {formatPrice(avgOrderValue)}
          </p>
        </div>
      </div>

      {/* Active Hover / Tap Readout */}
      <div className="mt-4 flex min-h-7 flex-wrap items-center justify-between gap-2 text-xs">
        {hovered ? (
          <p className="font-medium text-brand-700">
            <b>{hovered.label}</b> — Revenue: <b>{formatPrice(hovered.revenue)}</b> · {hovered.orders} order(s)
          </p>
        ) : (
          <p className="text-foreground/50">Tap or hover any bar to inspect daily sales</p>
        )}
        <span className="text-[11px] text-foreground/45">Peak: {formatPrice(maxRev)}</span>
      </div>

      {/* Responsive Bar Chart */}
      <div className="mt-2 flex h-44 items-end gap-1 border-b border-brand-100 pb-2 pt-4 sm:h-48 sm:gap-2">
        {data.map((pt) => {
          const pct = pt.revenue > 0 ? Math.max(6, Math.round((pt.revenue / maxRev) * 100)) : 2;
          const isHov = hovered?.date === pt.date;
          return (
            <button
              key={pt.date}
              type="button"
              onClick={() => setHovered(pt)}
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
              aria-label={`${pt.label}: ${formatPrice(pt.revenue)}, ${pt.orders} orders`}
              className="group flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
            >
              <div
                style={{ height: `${pct}%` }}
                className={`w-full max-w-[36px] rounded-t-lg transition-all duration-300 ${
                  pt.revenue === 0
                    ? "bg-brand-100/80"
                    : isHov
                    ? "bg-gold-500 shadow-md"
                    : "bg-gradient-to-t from-brand-700 to-brand-500"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* X-Axis Labels */}
      <div className="mt-2 flex justify-between text-[10px] text-foreground/55">
        {days === 7
          ? data.map((pt) => (
              <span key={pt.date} className="flex-1 text-center">
                {pt.label}
              </span>
            ))
          : [data[0], data[7], data[14], data[21], data[data.length - 1]]
              .filter(Boolean)
              .map((pt) => <span key={pt.date}>{pt.label}</span>)}
      </div>
    </section>
  );
}
