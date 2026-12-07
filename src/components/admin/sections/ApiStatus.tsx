"use client";

import { useMemo, useState } from "react";
import { MethodBadge } from "@/components/ui";
import { API_STATE, domainName, type ApiState } from "@/lib/admin-sample";
import { APIS } from "@/lib/catalog";
import { AdminPage, Empty, FilterBar, Panel, Pill, Select, TD, TH, TR, useDemoToast } from "../kit";

const START: Record<string, ApiState> = Object.fromEntries(APIS.map((a, i) => [a.slug, i % 7 === 3 ? "editing" : i % 9 === 5 ? "pending" : "ok"]));

/** v1: ApiStatusTab — Хэвийн / Засварлаж байгаа / Засварлалт ороогүй */
export function ApiStatus() {
  const [state, setState] = useState(START);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<ApiState | "all">("all");
  const [toast, show] = useDemoToast();
  const counts = useMemo(() => {
    const c = { ok: 0, editing: 0, pending: 0 } as Record<ApiState, number>;
    for (const v of Object.values(state)) c[v]++;
    return c;
  }, [state]);
  const list = APIS.filter((a) => (filter === "all" || state[a.slug] === filter) && (!q.trim() || a.name.toLowerCase().includes(q.trim().toLowerCase()) || a.path.includes(q.trim())));

  const tabs: { v: ApiState | "all"; label: string; n: number }[] = [
    { v: "all", label: "Бүгд", n: APIS.length },
    ...(Object.keys(API_STATE) as ApiState[]).map((k) => ({ v: k, label: API_STATE[k].label, n: counts[k] })),
  ];

  return (
    <AdminPage title="API төлөв өөрчлөх" desc="Засвартай API-г каталог болон төлөвийн хуудсанд тэмдэглэнэ.">
      <Panel
        flush
        title="API-н төлөв"
        desc={`${APIS.length} API`}
      >
        <FilterBar
          search={q}
          onSearch={setQ}
          placeholder="Нэр эсвэл замаар хайх"
          searchLabel="API хайх"
          selectClassName="w-60"
          value={filter}
          onChange={setFilter}
          options={tabs.map((t) => ({ value: t.v, label: `${t.label} · ${t.n}`, tone: t.v === "all" ? undefined : API_STATE[t.v].tone }))}
        />
        {list.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Нэр</th>
                  <th className={TH}>Систем</th>
                  <th className={TH}>Төлөв</th>
                  <th className={`${TH} w-64`}>Төлөв сонгох</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.slug} className={TR}>
                    <td className={TD}>
                      <div className="flex items-center gap-2">
                        <MethodBadge method={a.method} />
                        <span className="font-medium text-navy">{a.name}</span>
                      </div>
                    </td>
                    <td className={`${TD} text-ink-muted`}>{domainName(a.domain)}</td>
                    <td className={TD}>
                      <Pill tone={API_STATE[state[a.slug]].tone}>{API_STATE[state[a.slug]].label}</Pill>
                    </td>
                    <td className={TD}>
                      <Select
                        aria-label={`${a.name} төлөв`}
                        value={state[a.slug]}
                        onValueChange={(val) => {
                          const v = val as ApiState;
                          setState((s) => ({ ...s, [a.slug]: v }));
                          show(`«${a.name}»: ${API_STATE[v].label}.`);
                        }}
                        options={(Object.keys(API_STATE) as ApiState[]).map((k) => ({ value: k, label: API_STATE[k].label, tone: API_STATE[k].tone }))}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Энэ шүүлтүүрт API алга.</Empty>
        )}
      </Panel>
      {toast}
    </AdminPage>
  );
}
