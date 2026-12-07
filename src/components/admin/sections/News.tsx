"use client";

import { Pencil, Plus, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NEWS_SAMPLE } from "@/lib/admin-sample";
import { AdminPage, DatePicker, Field, Panel, Pill, Select, Switch, TD, TH, TR, TextArea, TextInput, useDemoToast } from "../kit";

type Status = "draft" | "published" | "scheduled";
const STATUS: Record<Status, { label: string; tone: "muted" | "ok" | "info" }> = {
  draft: { label: "Ноорог", tone: "muted" },
  published: { label: "Нийтэлсэн", tone: "ok" },
  scheduled: { label: "Товлосон", tone: "info" },
};
type Item = { id: number; title: string; date: string; status: Status; home: boolean; active: boolean; body?: string };
const blank = (): Item => ({ id: 0, title: "", date: "2026-12-03", status: "draft", home: false, active: true, body: "" });

/** v1: NewsTab — title, content, date, status, show on home, active */
export function News() {
  const [items, setItems] = useState<Item[]>(NEWS_SAMPLE);
  const [draft, setDraft] = useState<Item>(blank());
  const [toast, show] = useDemoToast();
  const set = <K extends keyof Item>(k: K, v: Item[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const editing = draft.id !== 0;

  return (
    <AdminPage
      title="Мэдээ & Зар"
      desc="Портал болон консолд гарах мэдээ, зар."
      actions={
        editing && (
          <Button variant="outline" size="md" onClick={() => setDraft(blank())}>
            <Plus className="size-4" aria-hidden />
            Шинэ мэдээ
          </Button>
        )
      }
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel title="Мэдээнүүд" desc={`${items.length} мэдээ`} flush>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Гарчиг</th>
                  <th className={TH}>Огноо</th>
                  <th className={TH}>Төлөв</th>
                  <th className={TH}>Нүүрт</th>
                  <th className={TH}>
                    <span className="sr-only">Үйлдэл</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((n) => (
                  <tr key={n.id} className={`${TR} ${draft.id === n.id ? "bg-tint/60" : ""}`}>
                    <td className={`${TD} font-medium text-navy`}>
                      {n.title}
                      {!n.active && <span className="ml-2 text-xs font-normal text-ink-muted">(идэвхгүй)</span>}
                    </td>
                    <td className={`${TD} whitespace-nowrap tabular-nums text-ink-muted`}>{n.date}</td>
                    <td className={TD}>
                      <Pill tone={STATUS[n.status].tone}>{STATUS[n.status].label}</Pill>
                    </td>
                    <td className={`${TD} text-ink-muted`}>{n.home ? "Тийм" : "—"}</td>
                    <td className={`${TD} text-right`}>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setDraft({ ...n, body: n.body ?? "" })} className="text-royal hover:bg-tint hover:text-royal">
                        <Pencil aria-hidden />
                        Засах
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={editing ? "Мэдээ засах" : "Шинэ мэдээ"} className="xl:sticky xl:top-24 xl:self-start">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (editing) {
                setItems((xs) => xs.map((x) => (x.id === draft.id ? draft : x)));
                show(`«${draft.title}» шинэчлэгдлээ.`);
              } else {
                setItems((xs) => [{ ...draft, id: Date.now() }, ...xs]);
                show(`«${draft.title}» нэмэгдлээ.`);
              }
              setDraft(blank());
            }}
          >
            <Field label="Гарчиг">
              <TextInput value={draft.title} onChange={(e) => set("title", e.target.value)} required />
            </Field>
            <Field label="Агуулга">
              <TextArea value={draft.body} onChange={(e) => set("body", e.target.value)} className="min-h-36" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Нийтлэх огноо">
                <DatePicker value={draft.date} onChange={(v) => set("date", v)} />
              </Field>
              <Field label="Төлөв">
                <Select
                  value={draft.status}
                  onValueChange={(v) => set("status", v as Status)}
                  options={(Object.keys(STATUS) as Status[]).map((s) => ({ value: s, label: STATUS[s].label }))}
                />
              </Field>
            </div>
            <div className="space-y-3 rounded-xl bg-canvas p-3.5">
              <div className="flex items-center justify-between text-sm text-navy">
                Нүүр хуудаст оруулах
                <Switch checked={draft.home} onChange={(v) => set("home", v)} label="Нүүр хуудаст оруулах" />
              </div>
              <div className="flex items-center justify-between text-sm text-navy">
                Идэвхтэй
                <Switch checked={draft.active} onChange={(v) => set("active", v)} label="Идэвхтэй" />
              </div>
            </div>
            <Button type="submit" size="xl" className="w-full" disabled={!draft.title.trim()}>
              <Send className="size-4" aria-hidden />
              {editing ? "Хадгалах" : "Нэмэх"}
            </Button>
          </form>
        </Panel>
      </div>
      {toast}
    </AdminPage>
  );
}
