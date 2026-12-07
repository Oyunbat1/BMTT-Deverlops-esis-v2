"use client";

import { useState } from "react";
import type { Param } from "@/lib/catalog";
import { Icon } from "./icons";
import { StatusBadge } from "./ui";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const clock = () => performance.now();

type Result = { status: number; ms: number; body: { SUCCESS_CODE?: number; RESPONSE_MESSAGE?: string } & Record<string, unknown> };

/**
 * Sandbox console. Calls our own /api/sandbox/[slug] route, never an
 * arbitrary URL.
 */
export function TryIt({ slug, params }: { slug: string; params: Param[] }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(params.map((p) => [p.name, p.example !== undefined ? String(p.example) : ""])),
  );
  const [invalid, setInvalid] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const editable = params.filter((p) => p.type !== "array" && p.type !== "object");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const missing = editable.filter((p) => p.required && !values[p.name]?.trim()).map((p) => p.name);
    setInvalid(missing);
    if (missing.length) {
      setResult(null);
      document.getElementById(`tryit-${missing[0]}`)?.focus();
      return;
    }
    setLoading(true);
    const t0 = clock();
    try {
      const res = await fetch(`/api/sandbox/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setResult({ status: res.status, ms: Math.round(clock() - t0), body: await res.json() });
    } catch {
      setResult({ status: 0, ms: 0, body: { RESPONSE_MESSAGE: "Сервертэй холбогдож чадсангүй. Сүлжээгээ шалгаад дахин илгээнэ үү." } });
    } finally {
      setLoading(false);
    }
  }

  const ok = result && result.status >= 200 && result.status < 300;

  return (
    <form onSubmit={send} noValidate className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-sm font-semibold text-navy">Туршиж үзэх</h2>
        <StatusBadge tone="warn" title="Жишээ өгөгдөл буцаана, бодит өгөгдөлд хүрэхгүй">
          Sandbox
        </StatusBadge>
      </div>
      <div className="space-y-3 p-5">
        {editable.length === 0 && <p className="text-sm text-ink-muted">Энэ API параметргүй. Шууд илгээж болно.</p>}
        {editable.map((p) => {
          const bad = invalid.includes(p.name);
          return (
            <div key={p.name}>
              <label htmlFor={`tryit-${p.name}`} className="flex items-baseline gap-2 text-xs font-medium text-ink-muted">
                <span className="font-mono text-navy">{p.name}</span>
                {p.required && (
                  <span className="text-err" aria-hidden>
                    *
                  </span>
                )}
                {p.required && <span className="sr-only">(заавал)</span>}
                <span className="ml-auto">{p.in === "path" ? "зам" : p.in === "query" ? "query" : "body"}</span>
              </label>
              <Input
                id={`tryit-${p.name}`}
                value={values[p.name] ?? ""}
                aria-invalid={bad || undefined}
                aria-describedby={bad ? `tryit-${p.name}-err` : undefined}
                onChange={(e) => {
                  setValues((v) => ({ ...v, [p.name]: e.target.value }));
                  if (bad) setInvalid((xs) => xs.filter((x) => x !== p.name));
                }}
                className="mt-1 h-10 bg-canvas font-mono text-sm md:text-sm"
              />
              {bad && (
                <p id={`tryit-${p.name}-err`} className="mt-1 text-xs text-err">
                  {p.desc} оруулна уу.
                </p>
              )}
            </div>
          );
        })}
        <Button type="submit" size="xl" disabled={loading} className="h-10 w-full rounded-lg">
          {loading ? "Илгээж байна…" : "Хүсэлт илгээх"}
        </Button>
      </div>
      <div aria-live="polite">
        {result && (
          <div className="border-t border-line bg-navy-deep">
            <div className="flex items-center gap-3 px-5 py-3 text-xs">
              <span className={`inline-flex items-center gap-1 font-mono font-semibold ${ok ? "text-[#7ee2a8]" : "text-[#ff9aa9]"}`}>
                <Icon name={ok ? "check" : "alert"} className="size-3.5" />
                {result.status || "Холболт тасарсан"}
              </span>
              {result.ms > 0 && <span className="text-on-dark-muted tabular-nums">{result.ms} ms</span>}
            </div>
            {!ok && result.body.RESPONSE_MESSAGE && (
              <p className="mx-5 mb-3 rounded-lg bg-err/20 px-3 py-2 text-sm text-white">{result.body.RESPONSE_MESSAGE}</p>
            )}
            <pre className="max-h-72 overflow-auto px-5 pb-5 font-mono text-xs leading-6 break-all whitespace-pre-wrap text-[#d6e4ff]">
              {JSON.stringify(result.body, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </form>
  );
}
