"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SYSTEMS, apiCount, type System } from "@/lib/admin-sample";
import { AdminPage, Empty, Field, Panel, TD, TH, TR, TextInput, useDemoToast } from "../kit";

/** v1: SectionTab — key + name → store.sections */
export function Systems() {
  const [rows, setRows] = useState<(System & { fresh?: boolean })[]>(SYSTEMS);
  const [key, setKey] = useState("");
  const [title, setTitle] = useState("");
  const [toast, show] = useDemoToast();
  const keyTaken = rows.some((r) => r.key === key.trim().toLowerCase());
  const keyOk = /^[a-z][a-z0-9_-]{1,23}$/.test(key.trim().toLowerCase());

  return (
    <AdminPage title="Системийн нэр нэмэх" desc="Каталогийн дээд түвшний систем (Section). Дэд бүлэг, API-г дараа нь нэмнэ.">
      <Panel title="Шинэ систем" desc="Key нь URL болон кодонд ашиглагдана: жижиг латин үсэг, тоо, зураас.">
        <form
          className="grid gap-4 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)_auto] md:items-end md:pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            const k = key.trim().toLowerCase();
            setRows((r) => [{ key: k, title: title.trim(), domain: "open", fresh: true }, ...r]);
            show(`«${title.trim()}» систем нэмэгдлээ.`);
            setKey("");
            setTitle("");
          }}
        >
          <Field label="Систем key" floatHint hint={key && !keyOk ? "2–24 тэмдэгт, үсгээр эхэлнэ" : key && keyTaken ? "Энэ key бүртгэлтэй байна" : "жишээ нь: k12"}>
            <TextInput value={key} onChange={(e) => setKey(e.target.value)} placeholder="k12" required aria-invalid={!!key && (!keyOk || keyTaken)} className="font-mono" />
          </Field>
          <Field label="Системийн нэр">
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ерөнхий боловсролын систем" required />
          </Field>
          <Button type="submit" size="xl" className="h-10 rounded-xl" disabled={!keyOk || keyTaken || !title.trim()}>
            <Plus className="size-4" aria-hidden />
            Нэмэх
          </Button>
        </form>
      </Panel>

      <Panel title="Системүүд" desc={`${rows.length} систем`} flush>
        {rows.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Key</th>
                  <th className={TH}>Нэр</th>
                  <th className={`${TH} text-right`}>API</th>
                  <th className={TH}>
                    <span className="sr-only">Үйлдэл</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key} className={`${TR} ${r.fresh ? "bg-tint/50" : ""}`}>
                    <td className={`${TD} font-mono text-sm text-royal`}>{r.key}</td>
                    <td className={`${TD} font-medium text-navy`}>{r.title}</td>
                    <td className={`${TD} text-right tabular-nums text-ink-muted`}>{r.fresh ? 0 : apiCount(r.domain)}</td>
                    <td className={`${TD} w-12 text-right`}>
                      {r.fresh && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))} className="text-ink-muted hover:bg-err/10 hover:text-err" aria-label={`${r.title} устгах`}>
                          <Trash2 aria-hidden />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Систем алга.</Empty>
        )}
      </Panel>
      {toast}
    </AdminPage>
  );
}
