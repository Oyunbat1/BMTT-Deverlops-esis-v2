"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

export function CopyButton({ text, label = "Хуулах", what, className = "" }: { text: string; label?: string; what?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
      className={`focus-ring inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-on-dark-muted transition-colors hover:bg-white/10 hover:text-white ${className}`}
    >
      <Icon name={done ? "check" : "copy"} className="size-3.5" />
      <span aria-live="polite">{done ? (what ? `${what} хуулагдлаа` : "Хуулагдлаа") : label}</span>
    </button>
  );
}

export function CodeTabs({ tabs, wrap = false }: { tabs: { key: string; label: string; code: string }[]; wrap?: boolean }) {
  const [active, setActive] = useState(tabs[0].key);
  const current = tabs.find((t) => t.key === active) ?? tabs[0];
  const pre = (code: string) => (
    <pre
      tabIndex={0}
      className={`focus-ring overflow-x-auto p-5 font-mono text-sm leading-6 text-[#d6e4ff] ${wrap ? "break-all whitespace-pre-wrap" : ""}`}
    >
      <code>{code}</code>
    </pre>
  );

  if (tabs.length === 1) {
    return (
      <div className="min-w-0 overflow-hidden rounded-2xl bg-navy-deep">
        <div className="flex items-center gap-1 border-b border-white/10 px-2 py-1.5">
          <span className="px-3 py-1.5 text-xs font-medium text-on-dark-muted">{current.label}</span>
          <CopyButton text={current.code} className="ml-auto" />
        </div>
        {pre(current.code)}
      </div>
    );
  }

  // shadcn Tabs (Radix): roving focus, arrow keys and ARIA wiring come with it.
  return (
    <Tabs value={active} onValueChange={setActive} className="min-w-0 gap-0 overflow-hidden rounded-2xl bg-navy-deep">
      <div className="flex items-center gap-1 border-b border-white/10 px-2 py-1.5">
        <TabsList aria-label="Хэл сонгох" className="h-auto gap-1 bg-transparent p-0">
          {tabs.map((t) => (
            <TabsTrigger
              key={t.key}
              value={t.key}
              className="h-auto flex-none rounded-md border-0 px-3 py-1.5 text-xs text-on-dark-muted hover:text-white data-[state=active]:bg-white/10 data-[state=active]:text-white data-[state=active]:shadow-none"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <CopyButton text={current.code} what={`${current.label} код`} className="ml-auto" />
      </div>
      {tabs.map((t) => (
        <TabsContent key={t.key} value={t.key} className="min-w-0">
          {pre(t.code)}
        </TabsContent>
      ))}
    </Tabs>
  );
}
