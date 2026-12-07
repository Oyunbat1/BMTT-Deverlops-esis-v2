"use client";

import { Check, X } from "lucide-react";
import { useMemo, useState } from "react";
import { MethodBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { PARTNERS_SAMPLE, type Partner, type Tone } from "@/lib/admin-sample";
import { APIS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { AdminPage, FilterBar, Panel, Pill, SearchInput, Select, StatusText, useDemoToast } from "../kit";

type Status = Partner["status"];
const STATUS: Record<Status, { label: string; tone: Tone }> = {
  granted: { label: "Эрх олгогдсон", tone: "ok" },
  pending: { label: "Хүлээгдэж буй", tone: "warn" },
  none: { label: "Эрх олгогдоогүй", tone: "muted" },
};

/** v1: GrantTab — partners, their requests, and per-API access */
export function Access() {
  const [partners, setPartners] = useState(PARTNERS_SAMPLE);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [q, setQ] = useState("");
  const [id, setId] = useState(partners[1].id);
  const [apiQ, setApiQ] = useState("");
  const [toast, show] = useDemoToast();

  const list = partners.filter((p) => (filter === "all" || p.status === filter) && (!q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase())));
  const p = partners.find((x) => x.id === id)!;
  const update = (patch: Partial<Partner>) =>
    setPartners((ps) =>
      ps.map((x) => {
        if (x.id !== id) return x;
        const n = { ...x, ...patch };
        // Overall status follows the per-API states, unless the patch sets it explicitly (approve / decline).
        return { ...n, status: patch.status ?? (n.apis.length ? "granted" : n.pendingApis?.length ? "pending" : "none") };
      }),
    );
  const pendingOf = (x: Partner) => x.pendingApis ?? [];
  const setApi = (slug: string, v: Status) => {
    const apis = p.apis.filter((s) => s !== slug);
    const pendingApis = pendingOf(p).filter((s) => s !== slug);
    (v === "granted" ? apis : v === "pending" ? pendingApis : []).push(slug);
    update({ apis, pendingApis });
  };
  const apis = useMemo(() => APIS.filter((a) => a.access !== "open" && (!apiQ.trim() || a.name.toLowerCase().includes(apiQ.trim().toLowerCase()))), [apiQ]);

  const count = (s: Status) => partners.filter((x) => x.status === s).length;

  return (
    <AdminPage title="Access олгох" desc="Түнш байгууллагын хүсэлтийг шийдвэрлэж, API тус бүрийн эрхийг тохируулна.">
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)] xl:gap-8">
        <Panel flush className="xl:sticky xl:top-24 xl:self-start">
          <FilterBar
            search={q}
            onSearch={setQ}
            searchLabel="Байгууллага хайх"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: `Бүгд · ${partners.length}` },
              { value: "pending", label: `Хүлээгдэж · ${count("pending")}`, tone: "warn" },
              { value: "granted", label: `Олгогдсон · ${count("granted")}`, tone: "ok" },
              { value: "none", label: `Олгоогүй · ${count("none")}`, tone: "muted" },
            ]}
          />
          <ul className="max-h-[70vh] overflow-y-auto p-3">
            {list.map((x) => (
              <li key={x.id}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setId(x.id)}
                  aria-current={x.id === id ? "true" : undefined}
                  className={cn("h-auto w-full justify-start rounded-lg px-4 py-3.5 text-left font-normal whitespace-normal", x.id === id ? "bg-tint hover:bg-tint" : "hover:bg-canvas")}
                >
                  <span className="block min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-navy">{x.name}</span>
                      <StatusText tone={STATUS[x.status].tone}>{STATUS[x.status].label}</StatusText>
                    </span>
                    <span className="mt-1.5 block truncate text-xs text-ink-muted">
                      {x.system} · {x.apis.length} API{pendingOf(x).length ? ` · ${pendingOf(x).length} хүлээгдэж` : ""}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
            {!list.length && <li className="px-3 py-6 text-center text-sm text-ink-muted">Олдсонгүй</li>}
          </ul>
        </Panel>

        <div className="min-w-0 space-y-8">
          <Panel
            title={p.name}
            desc={`${p.system} · Гэрээ ${p.contract}`}
            actions={<Pill tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Pill>}
          >
            {pendingOf(p).length ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/70 p-4 ring-1 ring-line backdrop-blur-md">
                <p className="text-sm text-navy">Энэ байгууллага API-н эрх хүссэн байна. Гэрээгээ шалгаад шийдвэрлэнэ үү.</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      update({ pendingApis: [], status: p.apis.length ? "granted" : "none" });
                      show(`${p.name}: хүсэлтийг татгалзлаа.`);
                    }}
                  >
                    <X className="size-4" aria-hidden />
                    Татгалзах
                  </Button>
                  <Button
                    size="md"
                    onClick={() => {
                      update({ apis: [...p.apis, ...pendingOf(p)], pendingApis: [], status: "granted" });
                      show(`${p.name}: эрх олголоо.`);
                    }}
                  >
                    <Check className="size-4" aria-hidden />
                    Зөвшөөрөх
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                {p.status === "granted" ? "Доорх API-уудад хандах эрхтэй. API тус бүрийн төлөвийг сонгож тохируулна." : "Одоогоор эрх олгогдоогүй. API-ийн төлөвийг «Эрх олгогдсон» болгоход эрх нээгдэнэ."}
              </p>
            )}
          </Panel>

          <Panel
            title="API тус бүрийн эрх"
            desc={`${p.apis.length} API олгогдсон${pendingOf(p).length ? ` · ${pendingOf(p).length} хүлээгдэж` : ""}`}
            actions={<div className="w-56 max-w-full"><SearchInput value={apiQ} onChange={(e) => setApiQ(e.target.value)} placeholder="API хайх" aria-label="API хайх" /></div>}
            flush
          >
            <ul className="divide-y divide-line">
              {apis.map((a) => {
                const cur: Status = p.apis.includes(a.slug) ? "granted" : pendingOf(p).includes(a.slug) ? "pending" : "none";
                return (
                  <li key={a.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4">
                    <MethodBadge method={a.method} />
                    <div className="min-w-[11rem] flex-1">
                      <p className="truncate text-sm font-medium text-navy">{a.name}</p>
                      <p className="truncate font-mono text-xs text-ink-muted">{a.path}</p>
                    </div>
                    <div className="w-44 shrink-0">
                      <Select
                        aria-label={`${a.name} эрхийн төлөв`}
                        value={cur}
                        onValueChange={(v) => {
                          setApi(a.slug, v as Status);
                          show(`${a.name}: ${STATUS[v as Status].label}.`);
                        }}
                        options={(["granted", "pending", "none"] as Status[]).map((k) => ({ value: k, label: STATUS[k].label, tone: STATUS[k].tone }))}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
      {toast}
    </AdminPage>
  );
}
