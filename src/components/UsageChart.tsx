"use client";

import { useState } from "react";

export type Day = { date: string; requests: number };

const fmt = (n: number) => n.toLocaleString("mn-MN");

/** Single-series column chart: daily requests. Royal Blue, ≤24px columns, 4px rounded caps, hover tooltip, table fallback. */
export function UsageChart({ days }: { days: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...days.map((d) => d.requests));
  const top = Math.ceil(max / 5000) * 5000;
  const ticks = [0, top / 2, top];
  const peak = days.findIndex((d) => d.requests === max);

  return (
    <figure aria-label="Сүүлийн 14 хоногийн өдрийн хүсэлт">
      <div className="relative h-56 pl-12">
        {ticks.map((t) => (
          <div key={t} className="absolute right-0 left-12 border-t border-line" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="absolute -top-2 -left-12 w-10 text-right font-mono text-xs text-ink-muted">{t / 1000}k</span>
          </div>
        ))}
        <div className="absolute inset-0 left-12 flex items-end gap-0.5">
          {days.map((d, i) => (
            <div
              key={d.date}
              className="focus-ring relative flex h-full flex-1 items-end justify-center rounded-sm"
              tabIndex={0}
              aria-label={`${d.date}: ${fmt(d.requests)} хүсэлт`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              <div
                className={`w-full max-w-6 rounded-t transition-opacity ${hover !== null && hover !== i ? "opacity-40" : ""}`}
                style={{ height: `${(d.requests / top) * 100}%`, background: "var(--color-royal)" }}
              />
              {i === peak && hover === null && (
                <span className="absolute font-mono text-xs text-ink" style={{ bottom: `calc(${(d.requests / top) * 100}% + 4px)` }}>
                  {fmt(d.requests)}
                </span>
              )}
              {hover === i && (
                <div
                  className="pointer-events-none absolute z-10 rounded-lg bg-navy-deep px-3 py-2 text-xs whitespace-nowrap text-white shadow-pop"
                  style={{ bottom: `calc(${(d.requests / top) * 100}% + 8px)` }}
                >
                  <div className="text-white/60">{d.date}</div>
                  <div className="font-mono font-medium">{fmt(d.requests)} хүсэлт</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-12 font-mono text-xs text-ink-muted">
        <span>{days[0].date}</span>
        <span>{days[days.length - 1].date}</span>
      </div>
      <details className="mt-3 text-xs text-ink-muted">
        <summary className="cursor-pointer hover:text-navy">Хүснэгтээр харах</summary>
        <table className="mt-2 w-full">
          <tbody>
            {days.map((d) => (
              <tr key={d.date} className="border-t border-line">
                <td className="py-1 font-mono">{d.date}</td>
                <td className="py-1 text-right font-mono">{fmt(d.requests)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
