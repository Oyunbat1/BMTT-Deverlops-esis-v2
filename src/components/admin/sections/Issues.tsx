"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ISSUE_STATUS, ISSUES_SAMPLE, type IssueStatus } from "@/lib/admin-sample";
import { cn } from "@/lib/utils";
import { AdminPage, Field, FilterBar, Panel, Select, Stat, StatusText, TextArea, TextInput, useDemoToast } from "../kit";

/** v1: IssuesTab → adminIssue (/api/issues-admin) */
export function Issues() {
  const [issues, setIssues] = useState(ISSUES_SAMPLE.map((i) => ({ ...i, note: "" })));
  const [filter, setFilter] = useState<IssueStatus | "all">("all");
  const [q, setQ] = useState("");
  const [id, setId] = useState(issues[0].id);
  const [toast, show] = useDemoToast();
  const cur = issues.find((i) => i.id === id)!;
  const [form, setForm] = useState({ status: cur.status, assignee: cur.assignee, note: cur.note });
  const pick = (nid: number) => {
    const n = issues.find((i) => i.id === nid)!;
    setId(nid);
    setForm({ status: n.status, assignee: n.assignee, note: n.note });
  };
  const n = (s: IssueStatus) => issues.filter((i) => i.status === s).length;
  const list = issues.filter((i) => (filter === "all" || i.status === filter) && (!q.trim() || `${i.subject} ${i.details}`.toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <AdminPage title="Санал хүсэлт шийдвэрлэх" desc="Түнш байгууллагуудын санал хүсэлт, алдааны мэдэгдэл.">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Нийт" value={issues.length} />
        {(Object.keys(ISSUE_STATUS) as IssueStatus[]).map((s) => (
          <Stat key={s} label={ISSUE_STATUS[s].label} value={n(s)} tone={s === "resolved" ? "ok" : undefined} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-8">
        <Panel flush>
          <FilterBar
            search={q}
            onSearch={setQ}
            placeholder="Хайх (гарчиг, дэлгэрэнгүй)"
            searchLabel="Санал хүсэлт хайх"
            label="Статусаар шүүх"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: `Бүгд · ${issues.length}` },
              ...(Object.keys(ISSUE_STATUS) as IssueStatus[]).map((k) => ({ value: k, label: `${ISSUE_STATUS[k].label} · ${n(k)}`, tone: ISSUE_STATUS[k].tone })),
            ]}
          />
          <ul className="divide-y divide-line">
            {list.map((i) => (
              <li key={i.id}>
                <Button type="button" variant="ghost" onClick={() => pick(i.id)} aria-current={i.id === id ? "true" : undefined} className={cn("h-auto w-full justify-start rounded-none px-6 py-4 text-left font-normal whitespace-normal", i.id === id ? "bg-tint/60 hover:bg-tint/60" : "hover:bg-canvas")}>
                  <span className="block min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate font-semibold text-navy">{i.subject}</span>
                    <StatusText tone={ISSUE_STATUS[i.status].tone}>{ISSUE_STATUS[i.status].label}</StatusText>
                  </span>
                  <span className="mt-1.5 flex gap-2 text-xs text-ink-muted">
                    <span className="font-mono">#{i.id}</span>
                    <span>{i.company}</span>
                    <span className="tabular-nums">{i.date}</span>
                    {i.assignee && <span>· {i.assignee}</span>}
                  </span>
                </span>
                </Button>
              </li>
            ))}
            {!list.length && <li className="px-5 py-10 text-center text-sm text-ink-muted">Санал хүсэлт алга.</li>}
          </ul>
        </Panel>

        <Panel title={`#${cur.id} ${cur.subject}`} desc={`${cur.company} · ${cur.date}`} className="xl:sticky xl:top-24 xl:self-start">
          <p className="rounded-xl bg-canvas p-3.5 text-sm leading-6 text-navy">{cur.details}</p>
          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setIssues((xs) => xs.map((x) => (x.id === id ? { ...x, ...form } : x)));
              show(`#${id}: ${ISSUE_STATUS[form.status].label}.`);
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Статус">
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((f) => ({ ...f, status: v as IssueStatus }))}
                  options={(Object.keys(ISSUE_STATUS) as IssueStatus[]).map((s) => ({ value: s, label: ISSUE_STATUS[s].label }))}
                />
              </Field>
              <Field label="Хариуцагч">
                <TextInput value={form.assignee} onChange={(e) => setForm((f) => ({ ...f, assignee: e.target.value }))} placeholder="хэнд өгөх…" />
              </Field>
            </div>
            <Field label="Шийдвэрийн тайлбар" hint="Түнш байгууллагад харагдана">
              <TextArea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Шийдвэрийн тайлбар…" />
            </Field>
            <Button type="submit" size="xl" className="w-full">
              <Save className="size-4" aria-hidden />
              Хадгалах
            </Button>
          </form>
        </Panel>
      </div>
      {toast}
    </AdminPage>
  );
}
