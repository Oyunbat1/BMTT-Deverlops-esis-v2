"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { ACCESS_LABEL, APIS, DOMAINS, type Access, type DomainKey } from "@/lib/catalog";
import { DomainIcon, Icon } from "./icons";
import { AccessBadge, MethodBadge } from "./ui";
import { Input } from "./ui/input";

const ACCESS_KEYS: Access[] = ["open", "grant", "restricted"];

export function CatalogBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const search = useRef<HTMLInputElement>(null);

  // All filter state lives in the URL, so a filtered view can be shared.
  const domain = (sp.get("domain") as DomainKey | null) ?? null;
  const access = (ACCESS_KEYS.find((a) => a === sp.get("access")) ?? null) as Access | null;
  const q = sp.get("q") ?? "";

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // "/" focuses search, like most developer portals.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(t.tagName)) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return APIS.filter(
      (a) =>
        (!domain || a.domain === domain) &&
        (!access || a.access === access) &&
        (!needle || [a.name, a.path, a.id, a.summary].some((s) => s.toLowerCase().includes(needle))),
    );
  }, [q, domain, access]);

  const filtered = Boolean(domain || access || q);
  const domainName = domain ? DOMAINS.find((d) => d.key === domain)?.name : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start" aria-label="Домэйн шүүлтүүр">
        <h2 className="px-3 text-sm font-semibold text-navy">Домэйн</h2>
        <ul className="mt-3 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          <li>
            <FilterButton active={!domain} onClick={() => update({ domain: null })} label="Бүх домэйн" count={APIS.length} />
          </li>
          {DOMAINS.map((d) => (
            <li key={d.key}>
              <FilterButton
                active={domain === d.key}
                onClick={() => update({ domain: d.key })}
                label={d.name}
                icon={d.icon}
                count={APIS.filter((a) => a.domain === d.key).length}
              />
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-0 flex-1 basis-64">
            <span className="sr-only">API хайх</span>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
            <Input
              ref={search}
              type="search"
              value={q}
              onChange={(e) => update({ q: e.target.value || null })}
              placeholder="Нэр, зам эсвэл API-ID-аар хайх"
              className="h-11 rounded-xl bg-white pr-12 pl-10 text-sm md:text-sm"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-line bg-canvas px-1.5 font-mono text-xs text-ink-muted sm:block">
              /
            </kbd>
          </label>
          <div className="flex rounded-xl border border-line bg-white p-1" role="group" aria-label="Хандалтын төрөл">
            {([null, ...ACCESS_KEYS] as const).map((a) => (
              <button
                key={a ?? "all"}
                type="button"
                onClick={() => update({ access: a })}
                aria-pressed={access === a}
                className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  access === a ? "bg-navy text-white" : "text-ink-muted hover:text-navy"
                }`}
              >
                {a ? ACCESS_LABEL[a] : "Бүгд"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex min-h-7 items-center justify-between gap-3 text-sm text-ink-muted">
          <p aria-live="polite">
            <span className="font-semibold text-navy tabular-nums">{list.length}</span> API
            {domainName && <span> ({domainName})</span>}
          </p>
          {filtered && (
            <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="focus-ring inline-flex items-center gap-1 rounded px-1 font-medium text-royal hover:text-navy">
              <Icon name="x" className="size-3.5" />
              Шүүлтүүр цэвэрлэх
            </button>
          )}
        </div>

        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {list.map((a) => (
            <li key={a.slug}>
              <Link href={`/apis/${a.slug}`} className="focus-ring group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-tint/60">
                <MethodBadge method={a.method} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-semibold text-navy group-hover:text-royal">{a.name}</h3>
                    <span className="font-mono text-xs text-ink-muted">{a.id}</span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">{a.path}</p>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted sm:line-clamp-1">{a.summary}</p>
                  <div className="mt-2 sm:hidden">
                    <AccessBadge access={a.access} />
                  </div>
                </div>
                <div className="hidden shrink-0 sm:block">
                  <AccessBadge access={a.access} />
                </div>
              </Link>
            </li>
          ))}
          {list.length === 0 && (
            <li className="px-5 py-16 text-center">
              <p className="font-semibold text-navy">Тохирох API олдсонгүй</p>
              <p className="mt-1 text-sm text-ink-muted">Өөр үгээр хайх эсвэл шүүлтүүрээ цэвэрлэнэ үү.</p>
              <button
                type="button"
                onClick={() => router.replace(pathname, { scroll: false })}
                className="focus-ring mt-5 inline-flex h-10 items-center rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-royal"
              >
                Шүүлтүүр цэвэрлэх
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

function FilterButton({ active, onClick, label, count, icon }: { active: boolean; onClick: () => void; label: string; count: number; icon?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap transition-colors ${
        active ? "bg-white font-semibold text-navy shadow-sm ring-1 ring-line" : "text-ink-muted hover:bg-white/70 hover:text-navy"
      }`}
    >
      {icon ? <DomainIcon name={icon} className={`size-4 ${active ? "text-royal" : ""}`} /> : <Icon name="globe" className="size-4 opacity-0" />}
      <span className="flex-1">{label}</span>
      <span className="text-xs text-ink-muted tabular-nums">{count}</span>
    </button>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]" aria-busy aria-label="Каталог ачаалж байна">
      <div className="hidden space-y-2 lg:block">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-9 animate-pulse rounded-lg bg-white" />
        ))}
      </div>
      <div className="space-y-3">
        <div className="h-11 animate-pulse rounded-xl bg-white" />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-white" />
        ))}
      </div>
    </div>
  );
}
