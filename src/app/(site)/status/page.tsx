import type { Metadata } from "next";
import { DomainIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { StatusBadge } from "@/components/ui";
import { DOMAINS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Үйлчилгээний төлөв" };

/*
 * Sample status. Wire to hubv2 /healthz + /readyz and per-domain error
 * rates from LOG_HUB (5-min buckets) once the status job exists.
 */
type State = "ok" | "degraded";
const STATE: Partial<Record<string, State>> = { health: "degraded" };
const NOTE: Partial<Record<string, string>> = {
  health: "ЭМХТ-ийн шөнийн татан авалт удааширсан. Эрт илрүүлгийн зөвлөмж 1–2 цаг хоцорч шинэчлэгдэж байна.",
};
const LABEL: Record<State, string> = { ok: "Хэвийн", degraded: "Удаашралтай" };
const UPDATED = "2026-12-03 10:40";

// 30 daily cells per domain: 1 = ok, 0 = degraded day.
const history = (key: string) => Array.from({ length: 30 }, (_, i) => (key === "health" && (i === 27 || i === 29) ? 0 : 1));

export default function StatusPage() {
  const rows = [...DOMAINS].sort((a, b) => Number(STATE[b.key] === "degraded") - Number(STATE[a.key] === "degraded"));
  const degraded = rows.filter((d) => STATE[d.key] === "degraded");

  return (
    <>
      <PageHero title="Үйлчилгээний төлөв">
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="inline-flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium ring-1 ring-white/15">
            <StatusDot state={degraded.length ? "degraded" : "ok"} />
            {degraded.length ? `${degraded.length} домэйн удаашралтай, бусад нь хэвийн` : "Бүх үйлчилгээ хэвийн ажиллаж байна"}
          </p>
          <p className="text-sm text-on-dark-muted">
            Шинэчилсэн: <time className="tabular-nums">{UPDATED}</time>
            <span className="ml-2 inline-flex align-middle">
              <StatusBadge tone="warn">Жишээ өгөгдөл</StatusBadge>
            </span>
          </p>
        </div>
      </PageHero>

      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((d) => {
            const state = STATE[d.key] ?? "ok";
            const days = history(d.key);
            const up = Math.round((days.filter(Boolean).length / days.length) * 1000) / 10;
            return (
              <li key={d.key} className="px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <DomainIcon name={d.icon} className="size-5 text-royal" />
                  <h2 className="flex-1 font-semibold text-navy">{d.name}</h2>
                  <StatusDot state={state} />
                  <span className={`text-sm font-medium ${state === "ok" ? "text-ok" : "text-warn"}`}>{LABEL[state]}</span>
                </div>
                {NOTE[d.key] && <p className="mt-2 text-sm text-ink-muted sm:pl-8">{NOTE[d.key]}</p>}
                <div className="mt-3 flex gap-0.5" role="img" aria-label={`${d.name}: сүүлийн 30 хоногт ${up}% хэвийн`}>
                  {days.map((v, i) => (
                    <span key={i} className={`h-7 flex-1 rounded-sm ${v ? "bg-ok-fill/80" : "bg-warn-fill"}`} title={v ? "Хэвийн" : "Удаашралтай"} />
                  ))}
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-ink-muted">
                  <span>30 хоногийн өмнө</span>
                  <span className="tabular-nums">{up}% хэвийн</span>
                  <span>Өнөөдөр</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

function StatusDot({ state }: { state: State }) {
  const color = state === "ok" ? "bg-ok-fill" : "bg-warn-fill";
  return (
    <span className="relative flex size-2.5" aria-hidden>
      {state === "degraded" && <span className={`absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping ${color}`} />}
      <span className={`relative size-2.5 rounded-full ${color}`} />
    </span>
  );
}
