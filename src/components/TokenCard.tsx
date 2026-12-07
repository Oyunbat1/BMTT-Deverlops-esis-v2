"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CopyButton } from "./CodeTabs";
import { Icon } from "./icons";

/**
 * Token rotation is the highest-stakes action in the console: it can break
 * every production integration. So: explain the consequence, offer a 24h
 * overlap, and require the org name typed back before acting.
 */
export function TokenCard({ org }: { org: string }) {
  const [step, setStep] = useState<"idle" | "confirm" | "done">("idle");
  const [typed, setTyped] = useState("");
  const [overlap, setOverlap] = useState(true);
  const match = typed.trim() === org;

  return (
    <section className="card min-w-0 p-6" aria-labelledby="token-title">
      <h2 id="token-title" className="font-bold text-navy">
        API токен
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Зөвхөн серверийн орчны хувьсагчид хадгална. Frontend, апп, git-д хэзээ ч бүү оруул.</p>

      <div className="mt-5 flex items-center gap-2 rounded-xl bg-navy-deep px-4 py-3">
        <Icon name="key" className="size-4 shrink-0 text-on-dark-muted" />
        <code className="min-w-0 flex-1 truncate font-mono text-sm text-white">esis_live_••••••••••••3f9a</code>
        <CopyButton text="esis_live_sample_token" label="Хуулах" what="Токен" />
      </div>

      <dl className="mt-5 space-y-2 text-sm">
        <Row k="Үүсгэсэн" v="2026-09-01" />
        <Row k="Сүүлд ашигласан" v="2 минутын өмнө, 202.21.xx.14" />
        <Row k="Зөвшөөрсөн IP" v="202.21.xx.xx/29" />
      </dl>

      {step === "idle" && (
        <Button type="button" variant="outline" size="md" onClick={() => setStep("confirm")} className="mt-5 h-10 w-full rounded-xl text-navy hover:bg-tint">
          Токен шинэчлэх…
        </Button>
      )}

      {step === "confirm" && (
        <div className="mt-5 rounded-xl border border-err/30 bg-err/5 p-4" role="group" aria-labelledby="rotate-title">
          <p id="rotate-title" className="flex items-center gap-2 text-sm font-semibold text-err">
            <Icon name="alert" className="size-4" />
            Шинэ токен үүсгэх
          </p>
          <p className="mt-2 text-sm leading-6 text-ink">Хуучин токеноор ажиллаж буй бүх интеграци шинэ токен руу шилжих ёстой.</p>
          <label className="mt-3 flex items-start gap-2 text-sm text-ink">
            <Checkbox checked={overlap} onCheckedChange={(v) => setOverlap(v === true)} className="mt-0.5" />
            Хуучин токеныг 24 цаг хүчинтэй үлдээх (шилжилтийн хугацаа)
          </label>
          <label htmlFor="rotate-confirm" className="mt-4 block text-sm text-ink">
            Баталгаажуулахын тулд <span className="font-semibold">{org}</span> гэж бичнэ үү
          </label>
          <Input id="rotate-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="mt-1 h-10 bg-white px-3 md:text-sm" />
          <div className="mt-4 flex gap-2">
            <Button type="button" size="md" disabled={!match} onClick={() => setStep("done")} className="h-10 flex-1 bg-err text-white hover:bg-err/90">
              Шинэ токен үүсгэх
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => {
                setStep("idle");
                setTyped("");
              }}
              className="h-10 bg-transparent text-navy hover:bg-white"
            >
              Болих
            </Button>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="mt-5 rounded-xl border border-ok/30 bg-ok/5 p-4 text-sm" role="status">
          <p className="flex items-center gap-2 font-semibold text-ok">
            <Icon name="check" className="size-4" />
            Шинэ токен үүслээ (жишээ горим)
          </p>
          <p className="mt-1 text-ink">
            Шинэ токен зөвхөн одоо нэг удаа харагдана, хадгалж аваарай.
            {overlap ? " Хуучин токен 24 цагийн дараа хүчингүй болно." : " Хуучин токен хүчингүй боллоо."}
          </p>
        </div>
      )}
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-ink-muted">{k}</dt>
      <dd className="text-right font-medium text-navy">{v}</dd>
    </div>
  );
}
