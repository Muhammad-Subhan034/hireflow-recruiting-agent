"use client";

import { useState } from "react";

export type BarDatum = {
  key: string;
  label: string;
  value: number; // 0-1 rate, or 0-100 score depending on `format`
  color: string;
  n: number;
};

export default function GroupBarChart({
  data,
  format = "percent",
  legend = true,
}: {
  data: BarDatum[];
  format?: "percent" | "number";
  legend?: boolean;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(...data.map((d) => d.value), format === "percent" ? 1 : 0);

  const fmt = (v: number) => (format === "percent" ? `${Math.round(v * 100)}%` : v.toFixed(0));

  return (
    <div>
      <div className="space-y-3">
        {data.map((d) => {
          const widthPct = Math.max(2, (d.value / max) * 100);
          const active = hover === d.key;
          return (
            <div
              key={d.key}
              className="group flex items-center gap-3"
              onMouseEnter={() => setHover(d.key)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="w-28 shrink-0 truncate font-mono text-[11px] uppercase tracking-wide text-ink-soft">
                {d.label}
              </span>
              <div className="relative h-6 flex-1 rounded-[2px] bg-manila/20">
                <div
                  className="h-6 rounded-r-[4px] transition-[width] duration-500 ease-out"
                  style={{
                    width: `${widthPct}%`,
                    background: d.color,
                    opacity: active ? 1 : 0.88,
                  }}
                />
                {active && (
                  <div className="pointer-events-none absolute -top-9 left-0 z-10 whitespace-nowrap rounded-sm border border-ink/15 bg-white px-2 py-1 text-[11px] text-ink shadow-sm">
                    {d.label}: {fmt(d.value)} · n={d.n}
                  </div>
                )}
              </div>
              <span className="w-14 shrink-0 text-right font-mono text-[12px] text-ink">
                {fmt(d.value)}
              </span>
            </div>
          );
        })}
      </div>
      {legend && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          {data.map((d) => (
            <span key={d.key} className="flex items-center gap-1.5 text-[11px] text-ink-soft">
              <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
              {d.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
