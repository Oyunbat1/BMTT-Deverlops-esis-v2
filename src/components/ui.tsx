import Image from "next/image";
import Link from "next/link";
import type { Access, Method } from "@/lib/catalog";
import { ACCESS_LABEL } from "@/lib/catalog";
import { Icon } from "./icons";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

// Text colours checked ≥4.5:1 against their own fill.
const METHOD_LIGHT: Record<Method, string> = {
  GET: "bg-sky/10 text-[#06618a] ring-sky/35",
  POST: "bg-royal/10 text-royal ring-royal/25",
  PUT: "bg-warn-fill/15 text-warn ring-warn-fill/40",
  DELETE: "bg-err/10 text-err ring-err/25",
};
const METHOD_DARK: Record<Method, string> = {
  GET: "bg-sky/15 text-sky ring-sky/30",
  POST: "bg-white/10 text-white ring-white/25",
  PUT: "bg-warn-fill/20 text-[#ffc56b] ring-warn-fill/40",
  DELETE: "bg-err/25 text-[#ff9aa9] ring-err/40",
};

export function MethodBadge({ method, size = "sm", onDark = false }: { method: Method; size?: "sm" | "md"; onDark?: boolean }) {
  return (
    <Badge
      className={`rounded-[6px] font-mono ring-1 ring-inset ${(onDark ? METHOD_DARK : METHOD_LIGHT)[method]} ${
        size === "md" ? "h-7 px-2.5" : "h-6 w-12"
      }`}
    >
      {method}
    </Badge>
  );
}

const ACCESS_HINT: Record<Access, string> = {
  open: "Бүртгэлтэй бүх байгууллага токеноороо шууд дуудна",
  grant: "Консолоос хүсэлт илгээж, БМТТ баталгаажуулсны дараа нээгдэнэ",
  restricted: "ЕБС эсвэл СӨБ гэрээ байгуулсан байгууллагад л нээгдэнэ",
};

/** Dot colours for every status badge: colour lives in the 6px dot, the badge itself stays white. */
export type StatusTone = "ok" | "warn" | "err" | "info" | "muted";
export const DOT: Record<StatusTone, string> = {
  ok: "bg-ok-fill",
  warn: "bg-warn-fill",
  err: "bg-err",
  info: "bg-royal",
  muted: "bg-[#9aa3b5]",
};

/** The one status badge: white, hairline outline, 6px radius, coloured dot. */
export function StatusBadge({ tone = "muted", title, children }: { tone?: StatusTone; title?: string; children: React.ReactNode }) {
  return (
    <span
      title={title}
      className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[6px] bg-white px-2.5 text-xs font-medium whitespace-nowrap text-ink ring-1 ring-line ring-inset"
    >
      <span className={`size-1.5 shrink-0 rounded-full ${DOT[tone]}`} aria-hidden />
      {children}
    </span>
  );
}

const ACCESS_TONE: Record<Access, StatusTone> = { open: "ok", grant: "info", restricted: "muted" };

export function AccessBadge({ access }: { access: Access }) {
  return (
    <StatusBadge tone={ACCESS_TONE[access]} title={ACCESS_HINT[access]}>
      {ACCESS_LABEL[access]}
      <span className="sr-only">: {ACCESS_HINT[access]}</span>
    </StatusBadge>
  );
}

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  // Brand Book §05: mark + wordmark; mark alone below 160px.
  return (
    <Link href="/" className="focus-ring flex items-center gap-3 rounded-lg" aria-label="ESIS Developers нүүр">
      <Image
        src={tone === "dark" ? "/brand/bmtt-mark-blue.png" : "/brand/bmtt-logo-white.png"}
        alt=""
        width={tone === "dark" ? 36 : 71}
        height={36}
        className={tone === "dark" ? "size-9" : "h-9 w-auto"}
        priority
      />
      <span className="flex flex-col leading-none">
        <span className={`text-base font-extrabold tracking-tight ${tone === "dark" ? "text-navy" : "text-white"}`}>ESIS Developers</span>
        <span className={`mt-1 text-xs font-medium ${tone === "dark" ? "text-ink-muted" : "text-on-dark-muted"}`}>БМТТ-ийн мэдээлэл солилцох HUB</span>
      </span>
    </Link>
  );
}

export function SectionTitle({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-3xl leading-[1.15] font-extrabold tracking-tight text-balance text-navy sm:text-4xl">
        {title}
      </h2>
      {lead && <p className="mt-3 text-base leading-7 text-pretty text-ink-muted">{lead}</p>}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "light" | "outline";
  arrow?: boolean;
}) {
  const v = { primary: "default", ghost: "onDark", light: "light", outline: "outline" } as const;
  return (
    <Button asChild size="xl" variant={v[variant]}>
      <Link href={href}>
        {children}
        {arrow && <Icon name="arrow" className="size-4 transition-transform group-hover/button:translate-x-0.5" />}
      </Link>
    </Button>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="focus-ring group inline-flex items-center gap-1.5 rounded text-sm font-semibold text-royal hover:text-navy">
      {children}
      <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
