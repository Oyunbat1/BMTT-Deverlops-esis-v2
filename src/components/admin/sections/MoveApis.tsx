"use client";

import { ArrowRightLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { MethodBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { GROUPS, SYSTEMS, domainName } from "@/lib/admin-sample";
import { APIS } from "@/lib/catalog";
import { AdminPage, Combobox, Field, Panel, SearchInput, Select, TD, TH, TR, TextInput, useDemoToast } from "../kit";

/** v1: BulkTab — pick many APIs, move them to another system / group path */
export function MoveApis() {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [system, setSystem] = useState(SYSTEMS[0].key);
  const [group, setGroup] = useState("");
  const [toast, show] = useDemoToast();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? APIS.filter((a) => a.name.toLowerCase().includes(s) || a.path.toLowerCase().includes(s)) : APIS;
  }, [q]);
  const allOn = list.length > 0 && list.every((a) => picked.has(a.slug));
  const toggle = (slug: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });

  return (
    <AdminPage title="API шилжүүлэх" desc="Олон API-г нэг дор өөр систем, бүлэг рүү шилжүүлнэ.">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="API сонгох" desc={`${picked.size} сонгосон`} actions={<div className="w-64 max-w-full"><SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Хайх…" aria-label="API хайх" /></div>} flush>
          <div className="max-h-[62vh] overflow-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-white">
                <tr>
                  <th className={`${TH} w-12`}>
                    <Checkbox
                      checked={allOn}
                      onCheckedChange={() => setPicked((p) => (allOn ? new Set([...p].filter((s) => !list.some((a) => a.slug === s))) : new Set([...p, ...list.map((a) => a.slug)])))}
                      aria-label="Бүгдийг сонгох"
                    />
                  </th>
                  <th className={TH}>API</th>
                  <th className={TH}>Одоогийн систем</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.slug} className={`${TR} cursor-pointer ${picked.has(a.slug) ? "bg-tint/60" : "hover:bg-canvas"}`} onClick={() => toggle(a.slug)}>
                    <td className={TD}>
                      <Checkbox checked={picked.has(a.slug)} onCheckedChange={() => toggle(a.slug)} onClick={(e) => e.stopPropagation()} aria-label={`${a.name} сонгох`} />
                    </td>
                    <td className={TD}>
                      <div className="flex items-center gap-2">
                        <MethodBadge method={a.method} />
                        <span className="font-medium text-navy">{a.name}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-ink-muted">{a.path}</p>
                    </td>
                    <td className={`${TD} text-ink-muted`}>{domainName(a.domain)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Хаашаа" className="lg:sticky lg:top-24 lg:self-start">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              show(`${picked.size} API «${SYSTEMS.find((s) => s.key === system)?.title}${group ? ` / ${group}` : ""}» руу шилжлээ.`);
              setPicked(new Set());
            }}
          >
            <Field label="Шинэ систем">
              <Select value={system} onValueChange={setSystem} options={SYSTEMS.map((s) => ({ value: s.key, label: s.title }))} />
            </Field>
            <Field label="Шинэ group path" hint="Хоосон бол системийн үндсэнд орно">
              <Combobox value={group} onChange={setGroup} options={GROUPS.filter((g) => g.system === system).map((g) => g.path)} placeholder="Бүлэг/Дэд бүлэг" />
            </Field>
            <Button type="submit" size="xl" className="w-full" disabled={!picked.size}>
              <ArrowRightLeft className="size-4" aria-hidden />
              {picked.size ? `${picked.size} API шилжүүлэх` : "API сонгоно уу"}
            </Button>
          </form>
        </Panel>
      </div>
      {toast}
    </AdminPage>
  );
}
