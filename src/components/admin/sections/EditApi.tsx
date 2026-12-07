"use client";

import { useMemo, useState } from "react";
import { MethodBadge } from "@/components/ui";
import { SYSTEMS } from "@/lib/admin-sample";
import { APIS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AdminPage, Panel, SearchInput, useDemoToast } from "../kit";
import { ApiEditor, type ApiDraft } from "./ApiEditor";

/** v1: EditApiTab → serviceEditor */
export function EditApi() {
  const [q, setQ] = useState("");
  const [slug, setSlug] = useState(APIS[0].slug);
  const [toast, show] = useDemoToast();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? APIS.filter((a) => a.name.toLowerCase().includes(s) || a.path.toLowerCase().includes(s)) : APIS;
  }, [q]);
  const api = APIS.find((a) => a.slug === slug)!;
  const draft: ApiDraft = {
    system: SYSTEMS.find((s) => s.domain === api.domain)?.key ?? SYSTEMS[0].key,
    group: "",
    name: api.name,
    method: api.method,
    path: api.path,
    source: "VIEW",
    sourceName: `V_${api.slug.toUpperCase().replace(/-/g, "_")}`,
    summary: api.summary,
    access: api.access,
    listed: true,
    params: api.params,
  };

  return (
    <AdminPage title="API засах" desc="Бүртгэлтэй API-г сонгоод засварлана.">
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Panel className="lg:sticky lg:top-24 lg:self-start" flush>
          <div className="border-b border-line p-3">
            <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Нэр эсвэл замаар хайх…" aria-label="API хайх" />
          </div>
          <ul className="max-h-[60vh] overflow-y-auto p-2" aria-label="API жагсаалт">
            {list.map((a) => (
              <li key={a.slug}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setSlug(a.slug)}
                  aria-current={a.slug === slug ? "true" : undefined}
                  className={cn("h-auto w-full justify-start rounded-lg px-3 py-2.5 text-left font-normal whitespace-normal", a.slug === slug ? "bg-tint hover:bg-tint" : "hover:bg-canvas")}
                >
                  <span className="block min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <MethodBadge method={a.method} />
                      <span className="min-w-0 truncate text-sm font-semibold text-navy">{a.name}</span>
                    </span>
                    <span className="mt-1 block truncate font-mono text-xs text-ink-muted">{a.path}</span>
                  </span>
                </Button>
              </li>
            ))}
            {!list.length && <li className="px-3 py-6 text-center text-sm text-ink-muted">Олдсонгүй</li>}
          </ul>
        </Panel>
        <ApiEditor key={slug} stacked initial={draft} submitLabel="Өөрчлөлт хадгалах" onSubmit={(d) => show(`«${d.name}» шинэчлэгдлээ.`)} />
      </div>
      {toast}
    </AdminPage>
  );
}
