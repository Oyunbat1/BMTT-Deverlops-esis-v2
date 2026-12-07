"use client";

import { DatabaseZap, Pause, RotateCcw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { XYP_STATS } from "@/lib/admin-sample";
import { AdminPage, Field, Panel, Pill, Stat, TextInput, useDemoToast } from "../kit";

/** Mongolian register number: two Cyrillic letters, eight digits. */
const REG = /^[А-ЯӨҮЁ]{2}\d{8}$/;

/** v1: xyp → livelihood-sync (/api/livelihood/stats, sync-sse, check-one, save-one, retry-errors-sse) */
export function Xyp() {
  const [stats, setStats] = useState(XYP_STATS);
  const [running, setRunning] = useState(false);
  const [reg, setReg] = useState("");
  const [result, setResult] = useState<null | { reg: string; found: boolean }>(null);
  const [toast, show] = useDemoToast();
  const left = stats.total - stats.fetched;
  const pct = (stats.fetched / stats.total) * 100;
  const active = running && left > 0;

  // a sample sync: moves the counter until everything is fetched or it's paused
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      setStats((s) => {
        const step = Math.min(s.total - s.fetched, 180 + Math.round(Math.random() * 120));
        return { ...s, fetched: s.fetched + step, errors: s.errors + (Math.random() < 0.3 ? 1 : 0) };
      });
    }, 450);
    return () => clearInterval(t);
  }, [active]);

  const regOk = REG.test(reg.trim().toUpperCase());

  return (
    <AdminPage title="ХУР-аас мэдээлэл татах" desc="Төрийн мэдээлэл солилцооны системээс (ХУР) иргэний амьжиргааны мэдээллийг шинэчилнэ.">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Нийт" value={stats.total} />
        <Stat label="Татагдсан" value={stats.fetched} tone="ok" />
        <Stat label="Үлдсэн" value={left} />
        <Stat label="Алдаатай" value={stats.errors} tone="err" />
      </div>

      <Panel
        title="Өгөгдлийн сангаас татах"
        desc="Татагдаагүй бүртгэлүүдийг ХУР-аас дарааллаар нь шинэчилнэ."
        actions={active ? <Pill tone="info">Татаж байна…</Pill> : left === 0 ? <Pill tone="ok">Дууссан</Pill> : null}
      >
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-navy">{pct.toFixed(1)}%</span>
          <span className="font-mono text-sm tabular-nums text-ink-muted">
            {stats.fetched.toLocaleString("en-US")} / {stats.total.toLocaleString("en-US")}
          </span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-canvas" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Татсан хувь">
          <div className="h-3 rounded-full bg-royal transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {active ? (
            <Button variant="outline" size="xl" onClick={() => setRunning(false)}>
              <Pause className="size-4" aria-hidden />
              Түр зогсоох
            </Button>
          ) : (
            <Button size="xl" disabled={left === 0} onClick={() => setRunning(true)}>
              <DatabaseZap className="size-4" aria-hidden />
              {stats.fetched > XYP_STATS.fetched ? "Үргэлжлүүлэх" : "Татаж эхлэх"}
            </Button>
          )}
          <Button
            variant="outline"
            size="xl"
            disabled={active || !stats.errors}
            onClick={() => {
              show(`${stats.errors} алдаатай бүртгэлийг дахин оролдлоо.`);
              setStats((s) => ({ ...s, errors: Math.round(s.errors * 0.2) }));
            }}
          >
            <RotateCcw className="size-4" aria-hidden />
            Алдаатайг дахин
          </Button>
        </div>
      </Panel>

      <Panel title="Регистрээр шалгах / хадгалах" desc="Нэг иргэний мэдээллийг шууд татаж харна.">
        <form
          className="flex flex-wrap items-end gap-3 pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            setResult({ reg: reg.trim().toUpperCase(), found: true });
          }}
        >
          <Field label="Регистрийн дугаар" floatHint hint={reg && !regOk ? "2 кирилл үсэг, 8 оронтой тоо" : undefined} className="w-64 max-w-full">
            <TextInput value={reg} onChange={(e) => setReg(e.target.value)} placeholder="АА00000000" className="font-mono uppercase" aria-invalid={!!reg && !regOk} maxLength={10} />
          </Field>
          <Button type="submit" size="xl" className="h-10 rounded-xl" disabled={!regOk}>
            <Search className="size-4" aria-hidden />
            Шалгах
          </Button>
        </form>

        {result && (
          <div className="mt-5 rounded-xl p-4 ring-1 ring-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-semibold text-navy">{result.reg}</p>
              <Pill tone="info">Жишээ хариу</Pill>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              {[
                ["Амьжиргааны түвшин", "Дунд"],
                ["Өрхийн гишүүд", "4"],
                ["Сүүлд шинэчилсэн", "2026-11-28"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-ink-muted">{k}</dt>
                  <dd className="font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
            <Button className="mt-4" size="md" onClick={() => show(`${result.reg} хадгалагдлаа.`)}>
              Хадгалах
            </Button>
          </div>
        )}
      </Panel>
      {toast}
    </AdminPage>
  );
}
