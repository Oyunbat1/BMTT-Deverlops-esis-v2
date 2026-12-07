"use client";

import { ChevronRight, FolderTree, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GROUPS, SYSTEMS } from "@/lib/admin-sample";
import { AdminPage, Field, Panel, Select, TextInput, useDemoToast } from "../kit";

/** v1: GroupTab — system + "Group/Sub group" path */
export function Groups() {
  const [rows, setRows] = useState(GROUPS.map((g) => ({ ...g, fresh: false })));
  const [system, setSystem] = useState(SYSTEMS[0].key);
  const [path, setPath] = useState("");
  const [toast, show] = useDemoToast();
  const clean = path
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean)
    .join("/");
  const taken = rows.some((r) => r.system === system && r.path === clean);

  return (
    <AdminPage title="Дэд бүлэг нэмэх" desc="Систем доторх бүлэг. Налуу зураасаар (/) дэд бүлэг үүсгэнэ.">
      <Panel title="Шинэ бүлэг">
        <form
          className="grid gap-4 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)_auto] md:items-end md:pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            setRows((r) => [{ system, path: clean, apis: 0, fresh: true }, ...r]);
            show(`«${clean}» бүлэг нэмэгдлээ.`);
            setPath("");
          }}
        >
          <Field label="Систем">
            <Select value={system} onValueChange={setSystem} options={SYSTEMS.map((s) => ({ value: s.key, label: s.title }))} />
          </Field>
          <Field label="Group path" floatHint hint={taken ? "Энэ бүлэг бүртгэлтэй байна" : "жишээ нь: Байгууллагын мэдээлэл/Бүлгийн мэдээлэл"}>
            <TextInput value={path} onChange={(e) => setPath(e.target.value)} placeholder="Бүлэг/Дэд бүлэг" required aria-invalid={taken} />
          </Field>
          <Button type="submit" size="xl" className="h-10 rounded-xl" disabled={!clean || taken}>
            <Plus className="size-4" aria-hidden />
            Нэмэх
          </Button>
        </form>
        {clean && (
          <p className="mt-4 flex flex-wrap items-center gap-1 text-sm text-ink-muted">
            <span className="font-semibold text-navy">{SYSTEMS.find((s) => s.key === system)?.title}</span>
            {clean.split("/").map((p, i) => (
              <span key={i} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                {p}
              </span>
            ))}
          </p>
        )}
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        {SYSTEMS.filter((s) => rows.some((r) => r.system === s.key)).map((s) => (
          <Panel key={s.key} title={s.title} desc={`${rows.filter((r) => r.system === s.key).length} бүлэг`}>
            <ul className="space-y-1">
              {rows
                .filter((r) => r.system === s.key)
                .map((r) => (
                  <li key={r.path} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm ${r.fresh ? "bg-tint/60" : ""}`}>
                    <FolderTree className="size-4 shrink-0 text-ink-muted" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-navy">{r.path}</span>
                    <span className="text-xs tabular-nums text-ink-muted">{r.apis} API</span>
                  </li>
                ))}
            </ul>
          </Panel>
        ))}
      </div>
      {toast}
    </AdminPage>
  );
}
