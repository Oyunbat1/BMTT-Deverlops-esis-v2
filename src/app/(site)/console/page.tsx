import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TokenCard } from "@/components/TokenCard";
import { UsageChart, type Day } from "@/components/UsageChart";
import { MethodBadge, StatusBadge } from "@/components/ui";
import { APIS } from "@/lib/catalog";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Консол" };

/*
 * Partner console — design-complete with sample data.
 * Wire-up map to v1 data (developer-esis):
 *   org + token     → ESIS_HUB.HUB_ENTRY_SOURCES (+ _CREDENTIALS)
 *   granted APIs    → ESIS_HUB.HUB_PARTNER_API_ACCESS
 *   access requests → ESIS_HUB.HUB_PARTNER_API_ACCESS_REQ
 *   usage           → ESIS_HUB.BS_SERVICE_LOG / LOG_HUB
 *   tickets         → ESIS_HUB.HUB_SUPPORT_ISSUES / _COMMENTS
 */

const DAYS: Day[] = [
  9120, 11840, 12410, 10380, 4210, 3980, 12960, 13420, 14110, 13870, 12050, 4630, 4410, 14820,
].map((requests, i) => {
  const d = new Date(Date.UTC(2026, 10, 20 + i));
  return { date: `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`, requests };
});

const GRANTED = ["group-student-list", "attendance-list", "classes-by-year", "news-posts", "news-delivered", "rental-book-distributions"];

const REQUESTS = [
  { slug: "group-attendance-save", status: "Хянагдаж буй", tone: "warn", date: "2026-12-01" },
  { slug: "assessment-class-grade", status: "Гэрээ шаардлагатай", tone: "muted", date: "2026-11-27" },
  { slug: "milk-consumption", status: "Зөвшөөрсөн", tone: "ok", date: "2026-11-18" },
] as const;

const TICKETS = [
  { id: "#1042", title: "attendance/save/v3 — 205 буцааж байна", status: "Хариу өгсөн", date: "12-02" },
  { id: "#1031", title: "Токен сэргээх хүсэлт", status: "Хаагдсан", date: "11-24" },
];

/** Partners and staff alike must be signed in; the window itself is sample data for now. */
export default function ConsolePage() {
  return (
    <Suspense fallback={<div className="mx-auto h-[70vh] max-w-page animate-pulse px-8 py-10" />}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  const user = await requireUser("/console");
  return <Console org={user.org ?? user.name} staff={user.role !== "partner"} />;
}

function Console({ org: ORG, staff }: { org: string; staff: boolean }) {
  const initials = ORG.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase();
  const total = DAYS.reduce((s, d) => s + d.requests, 0);
  return (
    <div className="mx-auto max-w-page px-5 py-10 sm:px-8">
      <p className="mb-6 flex items-start gap-2 rounded-xl bg-white px-4 py-2.5 text-sm text-ink ring-1 ring-line">
        <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-warn-fill" aria-hidden />
        <span>
          <span className="font-semibold">Жишээ өгөгдөл.</span> Туршилтын бүртгэлээр нэвтэрсэн. v1-тэй холбогдсоны дараа танай байгууллагын бодит мэдээлэл энд харагдана.
        </span>
      </p>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy text-lg font-extrabold text-white" aria-hidden>
            {initials}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl leading-[1.2] font-extrabold tracking-tight text-navy">{ORG}</h1>
            <p className="text-sm text-ink-muted">LMS түнш, ЕБС гэрээ #EBS-2026-018, 2027-08-31 хүртэл хүчинтэй</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {staff && (
            <Link href="/admin" className="focus-ring inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-royal ring-1 ring-line hover:bg-tint">
              Удирдлагын цонх
            </Link>
          )}
          <Link href="/apis?access=grant" className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl bg-royal px-4 text-sm font-semibold text-white transition-colors hover:bg-navy">
            API-д эрх хүсэх
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi label="Хүсэлт, 14 хоног" value={total.toLocaleString("mn-MN")} note="Өмнөх 14 хоногоос +8.2%" />
        <Kpi label="Алдааны хувь" value="0.41%" note="4xx ба 5xx" />
        <Kpi label="p95 хоцролт" value="212 ms" note="Бүх API" />
        <Kpi label="Идэвхтэй эрх" value={String(GRANTED.length)} note={`Каталогийн ${APIS.length} API-аас`} />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="card min-w-0 p-6" aria-labelledby="usage-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="usage-title" className="font-bold text-navy">
              Өдрийн хүсэлт
            </h2>
            <span className="text-xs text-ink-muted">Сүүлийн 14 хоног</span>
          </div>
          <div className="mt-6">
            <UsageChart days={DAYS} />
          </div>
        </section>
        <TokenCard org={ORG} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card min-w-0 overflow-hidden">
          <h2 className="border-b border-line px-6 py-4 font-bold text-navy">Олгогдсон эрх</h2>
          <ul className="divide-y divide-line">
            {GRANTED.map((slug) => {
              const a = APIS.find((x) => x.slug === slug)!;
              return (
                <li key={slug}>
                  <Link href={`/apis/${slug}`} className="focus-ring flex items-center gap-3 px-6 py-3 transition-colors hover:bg-tint/60">
                    <MethodBadge method={a.method} />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">{a.name}</span>
                    <span className="hidden font-mono text-xs text-ink-muted sm:inline">{a.id}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="min-w-0 space-y-6">
          <section id="access" className="card scroll-mt-24 overflow-hidden">
            <h2 className="border-b border-line px-6 py-4 font-bold text-navy">Эрхийн хүсэлтүүд</h2>
            <ul className="divide-y divide-line">
              {REQUESTS.map((r) => {
                const a = APIS.find((x) => x.slug === r.slug)!;
                return (
                  <li key={r.slug} className="flex items-center gap-3 px-6 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-navy">{a.name}</p>
                      <p className="text-xs text-ink-muted tabular-nums">{r.date}</p>
                    </div>
                    <StatusBadge tone={r.tone}>{r.status}</StatusBadge>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="support" className="card scroll-mt-24 overflow-hidden">
            <h2 className="border-b border-line px-6 py-4 font-bold text-navy">Санал хүсэлт</h2>
            <ul className="divide-y divide-line">
              {TICKETS.map((t) => (
                <li key={t.id} className="flex items-center gap-3 px-6 py-3 text-sm">
                  <span className="shrink-0 font-mono text-xs text-ink-muted">{t.id}</span>
                  <span className="min-w-0 flex-1 truncate text-navy" title={t.title}>
                    {t.title}
                  </span>
                  <StatusBadge tone={t.status === "Хаагдсан" ? "muted" : "info"}>{t.status}</StatusBadge>
                </li>
              ))}
            </ul>
            <details className="group border-t border-line">
              <summary className="focus-ring flex cursor-pointer list-none items-center gap-2 px-6 py-3 text-sm font-semibold text-royal hover:text-navy">
                <Icon name="arrow" className="size-4 transition-transform group-open:rotate-90" />
                Шинэ тасалбар нээх
              </summary>
              <form className="space-y-3 px-6 pb-5">
                <label className="block text-sm text-ink">
                  Асуудлыг товч бичнэ үү
                  <Textarea
                    rows={3}
                    placeholder="Ж: attendance/save/v3 дээр 2026-12-03 10:12-т 205 буцаасан, studentGroupId 482113"
                    className="mt-1 rounded-lg bg-canvas px-3 py-2 md:text-sm"
                  />
                </label>
                <p className="text-xs text-ink-muted">Хүсэлтийн цаг, API ID, параметрийг бичвэл хурдан шийдэгдэнэ.</p>
                <Button type="button" size="md" disabled title="Жишээ горимд илгээх боломжгүй">
                  Илгээх (жишээ горим)
                </Button>
              </form>
            </details>
          </section>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="card min-w-0 p-4 sm:p-5">
      <dt className="text-xs font-medium text-ink-muted">{label}</dt>
      <dd className="mt-2 text-2xl font-extrabold tracking-tight text-navy tabular-nums">{value}</dd>
      <dd className="mt-1 text-xs text-ink-muted">{note}</dd>
    </div>
  );
}
