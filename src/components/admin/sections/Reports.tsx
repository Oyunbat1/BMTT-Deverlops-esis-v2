"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CHANGES_SAMPLE, SYSTEMS, USAGE_BY_SYSTEM } from "@/lib/admin-sample";
import { APIS } from "@/lib/catalog";
import { AdminPage, Empty, FilterBar, Panel, Pill, Select, Stat, TD, TH, TR, useDemoToast } from "../kit";

type Period = "7" | "30" | "90";
const SCALE: Record<Period, number> = { "7": 0.24, "30": 1, "90": 2.85 };

/** v1: ReportsTab — usage per system, added/edited services, Word export */
export function Reports() {
  const [period, setPeriod] = useState<Period>("30");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "Нэмсэн" | "Засварласан">("all");
  const [toast, show] = useDemoToast();
  const nameOf = (slug: string) => APIS.find((a) => a.slug === slug)?.name ?? slug;
  const changes = CHANGES_SAMPLE.filter((c) => (kind === "all" || c.kind === kind) && (!q.trim() || `${nameOf(c.api)} ${c.by}`.toLowerCase().includes(q.trim().toLowerCase())));
  const kindN = (k: string) => CHANGES_SAMPLE.filter((c) => c.kind === k).length;
  const rows = USAGE_BY_SYSTEM.map((r) => ({ ...r, requests: Math.round(r.requests * SCALE[period]), title: SYSTEMS.find((s) => s.key === r.key)?.title ?? r.key }));
  const total = rows.reduce((s, r) => s + r.requests, 0);
  const max = Math.max(...rows.map((r) => r.requests));

  return (
    <AdminPage
      title="Тайлан"
      desc="Сервисийн ашиглалт, өөрчлөлтийн тойм."
      actions={
        <>
          <div className="w-40">
            <Select
              aria-label="Хугацаа"
              value={period}
              onValueChange={(v) => setPeriod(v as Period)}
              options={[
                { value: "7", label: "7 хоног" },
                { value: "30", label: "30 хоног" },
                { value: "90", label: "90 хоног" },
              ]}
            />
          </div>
          <Button variant="outline" size="md" onClick={() => show("Word тайлан бэлтгэгдлээ.")}>
            <Download className="size-4" aria-hidden />
            Word тайлан
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Нийт хүсэлт" value={total} sub={`Сүүлийн ${period} хоног`} />
        <Stat label="Каталог дахь API" value={APIS.length} sub="200+ endpoint-оос" />
        <Stat label="Идэвхтэй түнш" value={Math.round(44 * Math.min(1, SCALE[period] + 0.4))} />
        <Stat label="Амжилттай хариу" value="99.2%" tone="ok" sub="200 ба 205" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-8">
        <Panel title="Систем тус бүрийн хүсэлт" desc={`Сүүлийн ${period} хоног`}>
          <ul className="space-y-3.5">
            {rows.map((r) => (
              <li key={r.key}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium text-navy">{r.title}</span>
                  <span className="shrink-0 font-mono text-sm tabular-nums text-ink-muted">{r.requests.toLocaleString("en-US")}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-canvas" aria-hidden>
                  <div className="h-2 rounded-full bg-royal transition-[width] duration-500" style={{ width: `${(r.requests / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Нэмсэн болон засварласан сервисүүд" desc={`${CHANGES_SAMPLE.length} өөрчлөлт`} flush>
          <FilterBar
            search={q}
            onSearch={setQ}
            placeholder="Сервис эсвэл хүнээр хайх"
            searchLabel="Өөрчлөлт хайх"
            label="Төрлөөр шүүх"
            value={kind}
            onChange={setKind}
            options={[
              { value: "all", label: `Бүгд · ${CHANGES_SAMPLE.length}` },
              { value: "Нэмсэн", label: `Нэмсэн · ${kindN("Нэмсэн")}`, tone: "info" },
              { value: "Засварласан", label: `Засварласан · ${kindN("Засварласан")}`, tone: "muted" },
            ]}
          />
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[440px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Огноо</th>
                  <th className={TH}>Сервисийн нэр</th>
                  <th className={TH}>Төрөл</th>
                  <th className={TH}>Хэн</th>
                </tr>
              </thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={`${c.date}-${c.api}`} className={TR}>
                    <td className={`${TD} whitespace-nowrap tabular-nums text-ink-muted`}>{c.date}</td>
                    <td className={`${TD} font-medium text-navy`}>{nameOf(c.api)}</td>
                    <td className={TD}>
                      <Pill tone={c.kind === "Нэмсэн" ? "info" : "muted"}>{c.kind}</Pill>
                    </td>
                    <td className={`${TD} whitespace-nowrap text-ink-muted`}>{c.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!changes.length && <Empty>Өөрчлөлт олдсонгүй.</Empty>}
        </Panel>
      </div>
      {toast}
    </AdminPage>
  );
}
