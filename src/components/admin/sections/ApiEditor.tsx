"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { AccessBadge, MethodBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GROUPS, SYSTEMS } from "@/lib/admin-sample";
import type { Access, Method, Param } from "@/lib/catalog";
import { Combobox, Field, Panel, Select, Switch, TextArea, TextInput } from "../kit";

export type ApiDraft = {
  system: string;
  group: string;
  name: string;
  method: Method;
  path: string;
  source: "API" | "VIEW" | "PROC";
  sourceName: string;
  summary: string;
  access: Access;
  listed: boolean;
  params: Param[];
};

export const EMPTY_DRAFT: ApiDraft = {
  system: SYSTEMS[0].key,
  group: "",
  name: "",
  method: "GET",
  path: "/",
  source: "VIEW",
  sourceName: "",
  summary: "",
  access: "grant",
  listed: true,
  params: [],
};

const METHODS: Method[] = ["GET", "POST", "PUT", "DELETE"];
const ACCESS: { v: Access; label: string }[] = [
  { v: "open", label: "Нээлттэй" },
  { v: "grant", label: "Эрх хүсэх" },
  { v: "restricted", label: "Хязгаарлагдмал" },
];

/** The API form shared by «API нэмэх» and «API засах» (v1: AddApiTab, serviceEditor). */
export function ApiEditor({
  initial,
  submitLabel,
  onSubmit,
  stacked = false,
}: {
  initial: ApiDraft;
  submitLabel: string;
  onSubmit: (d: ApiDraft) => void;
  /** one column, for narrow places (beside the API list) */
  stacked?: boolean;
}) {
  const [d, setD] = useState<ApiDraft>(initial);
  const set = <K extends keyof ApiDraft>(k: K, v: ApiDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setParam = (i: number, p: Partial<Param>) => set("params", d.params.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const groups = GROUPS.filter((g) => g.system === d.system);
  const valid = d.name.trim() && d.path.startsWith("/") && d.path.length > 1 && d.sourceName.trim();

  return (
    <form
      className={stacked ? "grid gap-6" : "grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(d);
      }}
    >
      <div className="min-w-0 space-y-6">
        <Panel title="Ерөнхий">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Систем">
              <Select value={d.system} onValueChange={(v) => setD((x) => ({ ...x, system: v, group: "" }))} options={SYSTEMS.map((s) => ({ value: s.key, label: s.title }))} />
            </Field>
            <Field label="Бүлэг" hint="Сонгох эсвэл шинээр бичих">
              <Combobox value={d.group} onChange={(v) => set("group", v)} options={groups.map((g) => g.path)} placeholder="Бүлэг сонгох эсвэл бичих…" />
            </Field>
            <Field label="Сервисийн нэр" className="sm:col-span-2">
              <TextInput value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="Бүлгийн суралцагчдын жагсаалт" required />
            </Field>
            <Field label="Тайлбар" className="sm:col-span-2">
              <TextArea value={d.summary} onChange={(e) => set("summary", e.target.value)} placeholder="API-н тайлбар…" />
            </Field>
          </div>
        </Panel>

        <Panel title="Endpoint ба эх сурвалж">
          <div className="grid gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
            <Field label="Method">
              <Select value={d.method} onValueChange={(v) => set("method", v as Method)} options={METHODS.map((m) => ({ value: m, label: m }))} />
            </Field>
            <Field label="Зам (path)">
              <TextInput value={d.path} onChange={(e) => set("path", e.target.value)} placeholder="/api/..." className="font-mono" required />
            </Field>
            <Field label="Төрөл">
              <Select value={d.source} onValueChange={(v) => set("source", v as ApiDraft["source"])} options={["VIEW", "PROC", "API"].map((v) => ({ value: v, label: v }))} />
            </Field>
            <Field label="VIEW / PROC нэр">
              <TextInput value={d.sourceName} onChange={(e) => set("sourceName", e.target.value)} placeholder="view/procedure нэр" className="font-mono" required />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Параметрүүд"
          desc={d.params.length ? `${d.params.length} параметр` : "Параметргүй"}
          actions={
            <Button type="button" variant="outline" size="md" onClick={() => set("params", [...d.params, { name: "", in: "query", type: "string", required: false, desc: "" }])}>
              <Plus className="size-4" aria-hidden />
              Параметр
            </Button>
          }
        >
          {d.params.length ? (
            <ul className="space-y-3">
              {d.params.map((p, i) => (
                <li key={i} className="grid items-end gap-3 rounded-xl bg-canvas p-3 sm:grid-cols-[minmax(0,1.1fr)_110px_120px_minmax(0,1.4fr)_auto_auto]">
                  <Field label="Нэр">
                    <TextInput value={p.name} onChange={(e) => setParam(i, { name: e.target.value })} className="font-mono" placeholder="STUDENT_GROUP_ID" />
                  </Field>
                  <Field label="Хаана">
                    <Select value={p.in} onValueChange={(v) => setParam(i, { in: v as Param["in"] })} options={["path", "query", "body"].map((v) => ({ value: v, label: v }))} />
                  </Field>
                  <Field label="Төрөл">
                    <Select value={p.type} onValueChange={(v) => setParam(i, { type: v as Param["type"] })} options={["string", "number", "boolean", "array", "object"].map((v) => ({ value: v, label: v }))} />
                  </Field>
                  <Field label="Тайлбар">
                    <TextInput value={p.desc} onChange={(e) => setParam(i, { desc: e.target.value })} />
                  </Field>
                  <div className="flex h-10 items-center gap-2 text-sm text-navy">
                    <Switch checked={p.required} onChange={(v) => setParam(i, { required: v })} label={`${p.name || "Параметр"} заавал эсэх`} />
                    Заавал
                  </div>
                  <button
                    type="button"
                    onClick={() => set("params", d.params.filter((_, j) => j !== i))}
                    className="focus-ring grid size-10 place-items-center rounded-lg text-ink-muted hover:bg-err/10 hover:text-err"
                    aria-label={`${p.name || "Параметр"} устгах`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Параметр нэмэхгүй бол API шууд дуудагдана.</p>
          )}
        </Panel>
      </div>

      {/* right: access + preview */}
      <div className={stacked ? "grid min-w-0 gap-6 md:grid-cols-2" : "min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start"}>
        <Panel title="Хандалт">
          <RadioGroup value={d.access} onValueChange={(v) => set("access", v as Access)} aria-label="Хандалтын төрөл" className="gap-2">
            {ACCESS.map((a) => (
              <label key={a.v} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ${d.access === a.v ? "bg-tint ring-royal/40" : "ring-line hover:bg-canvas"}`}>
                <RadioGroupItem value={a.v} />
                <span className="text-sm font-medium text-navy">{a.label}</span>
              </label>
            ))}
          </RadioGroup>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm text-navy">
            Каталогт харуулах
            <Switch checked={d.listed} onChange={(v) => set("listed", v)} label="Каталогт харуулах" />
          </div>
        </Panel>

        <Panel title="Каталогт ингэж харагдана">
          <div className="rounded-xl p-4 ring-1 ring-line">
            <div className="flex items-center gap-2">
              <MethodBadge method={d.method} />
              <span className="min-w-0 truncate font-mono text-sm text-navy">{d.path || "/"}</span>
            </div>
            <p className="mt-2.5 font-semibold text-navy">{d.name || "Сервисийн нэр"}</p>
            <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{d.summary || "Тайлбар энд гарна."}</p>
            <div className="mt-3">
              <AccessBadge access={d.access} />
            </div>
          </div>
          <Button type="submit" size="xl" className="mt-4 w-full" disabled={!valid}>
            <Save className="size-4" aria-hidden />
            {submitLabel}
          </Button>
        </Panel>
      </div>
    </form>
  );
}
