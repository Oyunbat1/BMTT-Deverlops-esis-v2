"use client";

import { format } from "date-fns";
import { ADMIN_COL } from "./layout";
import { mn } from "date-fns/locale/mn";
import { CalendarIcon, Check, ChevronsUpDown, Plus, Search } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select as UiSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch as UiSwitch } from "@/components/ui/switch";
import { DOT, StatusBadge, type StatusTone } from "@/components/ui";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/admin-sample";

/** Page heading for every admin section. */
export function AdminPage({
  title,
  desc,
  actions,
  children,
}: {
  title: string;
  desc?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={ADMIN_COL}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl leading-[1.2] font-extrabold tracking-tight text-navy">{title}</h1>
          {desc && <p className="mt-1.5 text-sm text-ink-muted">{desc}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="mt-7 space-y-6">{children}</div>
    </div>
  );
}

export function Panel({
  title,
  desc,
  actions,
  children,
  className,
  flush = false,
}: {
  title?: string;
  desc?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** no inner padding, for tables */
  flush?: boolean;
}) {
  return (
    <section className={cn("min-w-0 rounded-2xl bg-white/70 ring-1 ring-line backdrop-blur-md", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-bold text-navy">{title}</h2>}
            {desc && <p className="mt-0.5 text-sm text-ink-muted">{desc}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/** Shared sizing so every shadcn control in the admin is 40px tall with the same radius. */
const CONTROL = "h-10 rounded-xl border-input bg-white px-3 text-sm text-navy shadow-none focus-visible:shadow-none focus-visible:ring-0 hover:border-[#c0cce4] focus-visible:border-royal  aria-invalid:border-err ";

/** A label wrapping its control, so the two are tied together without ids. */
/** `floatHint` hangs the hint below the control without adding height, so controls in one row stay on one line. */
export function Field({ label, hint, floatHint, children, className }: { label: string; hint?: string; floatHint?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("group/field relative block min-w-0", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {children}
      {hint && <span className={cn("block text-xs text-ink-muted group-has-[[aria-invalid=true]]/field:text-err", floatHint ? "absolute top-full left-0 mt-1.5 w-full" : "mt-1.5")}>{hint}</span>}
    </label>
  );
}

export function TextInput({ className, ...p }: React.ComponentProps<typeof Input>) {
  return <Input {...p} className={cn(CONTROL, "placeholder:text-ink-muted/70 md:text-sm", className)} />;
}

export function TextArea({ className, ...p }: React.ComponentProps<typeof Textarea>) {
  return <Textarea {...p} className={cn(CONTROL, "h-auto min-h-24 py-2.5 leading-6 md:text-sm", className)} />;
}

export type Option = { value: string; label: string; tone?: StatusTone };

/** shadcn Select. Pass `options`; `onValueChange` gets the chosen value. */
export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": invalid,
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}) {
  return (
    <UiSelect value={value} onValueChange={onValueChange}>
      <SelectTrigger aria-label={ariaLabel} aria-invalid={invalid} className={cn(CONTROL, "w-full data-[size=default]:h-10 *:data-[slot=select-value]:min-w-0", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={6} className="rounded-xl p-1 shadow-pop">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="rounded-lg py-2 text-sm">
            {o.tone && <span className={cn("size-1.5 shrink-0 rounded-full", DOT[o.tone])} aria-hidden />}
            <span className="truncate">{o.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </UiSelect>
  );
}

/** Search + status dropdown sharing one 40px row — the standard filter row above admin lists and tables. */
export function FilterBar<T extends string>({
  search,
  onSearch,
  placeholder = "Хайх…",
  searchLabel,
  value,
  onChange,
  options,
  label = "Төлөвөөр шүүх",
  selectClassName = "w-[10.75rem]",
}: {
  search: string;
  onSearch: (v: string) => void;
  placeholder?: string;
  searchLabel: string;
  value: T;
  onChange: (v: T) => void;
  options: Option[];
  label?: string;
  /** width of the status dropdown; widen it when option labels are long */
  selectClassName?: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-line p-4">
      <div className="min-w-0 flex-1 sm:max-w-sm">
        <SearchInput value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} aria-label={searchLabel} />
      </div>
      <div className={cn("shrink-0", selectClassName)}>
        <Select aria-label={label} value={value} onValueChange={(v) => onChange(v as T)} options={options} />
      </div>
    </div>
  );
}

/** Quiet status for dense lists: a dot and text, no outline (the outlined badge stays for headers and tables). */
export function StatusText({ tone = "muted", children }: { tone?: StatusTone; children: React.ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-ink">
      <span className={cn("size-1.5 rounded-full", DOT[tone])} aria-hidden />
      {children}
    </span>
  );
}

/** Pick from a list or type a new value (shadcn Popover + Command). */
export function Combobox({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder = "Хайх эсвэл шинээр бичих…",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  searchPlaceholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const typed = q.trim();
  const exists = options.some((o) => o.toLowerCase() === typed.toLowerCase());
  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setQ("");
  };
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
    >
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-expanded={open} className={cn(CONTROL, "w-full justify-between font-normal", !value && "text-ink-muted/70", className)}>
          <span className="truncate">{value || placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 text-ink-muted" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className="w-(--radix-popover-trigger-width) min-w-64 rounded-xl p-0 shadow-pop">
        <Command>
          <CommandInput value={q} onValueChange={setQ} placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{typed ? "Тохирох бүлэг алга." : "Бүлэг алга."}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem key={o} value={o} onSelect={() => pick(o)}>
                  {o}
                  <Check className={cn("ml-auto size-4 text-royal", value === o ? "opacity-100" : "opacity-0")} aria-hidden />
                </CommandItem>
              ))}
              {typed && !exists && (
                <CommandItem value={`__new__${typed}`} onSelect={() => pick(typed)}>
                  <Plus className="size-4 text-royal" aria-hidden />
                  Шинээр нэмэх: «{typed}»
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/** shadcn Popover + Calendar. Value is an ISO date, YYYY-MM-DD. */
export function DatePicker({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(`${value}T00:00:00`) : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className={cn(CONTROL, "w-full justify-start gap-2 font-normal tabular-nums", !date && "text-ink-muted/70", className)}>
          <CalendarIcon className="size-4 text-ink-muted" aria-hidden />
          {date ? format(date, "yyyy-MM-dd") : "Огноо сонгох"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className="w-auto rounded-xl p-0 shadow-pop">
        <Calendar
          mode="single"
          locale={mn}
          selected={date}
          defaultMonth={date}
          onSelect={(d) => {
            if (d) onChange(format(d, "yyyy-MM-dd"));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function SearchInput(p: React.ComponentProps<typeof Input>) {
  return (
    <div className="relative min-w-0">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <TextInput type="search" {...p} className={cn("pl-9", p.className)} />
    </div>
  );
}

/** shadcn Switch with the admin's accessible-name API. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <UiSwitch checked={checked} onCheckedChange={onChange} aria-label={label} />;
}

export function Pill({ tone = "muted", children }: { tone?: Tone; children: React.ReactNode }) {
  return <StatusBadge tone={tone}>{children}</StatusBadge>;
}

/** Stat tile: one number and its label. */
export function Stat({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone?: Tone }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/70 p-5 ring-1 ring-line backdrop-blur-md">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold tracking-tight tabular-nums", tone === "err" ? "text-err" : tone === "ok" ? "text-ok" : "text-navy")}>
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </p>
      {sub && <p className="mt-1 text-xs text-ink-muted">{sub}</p>}
    </div>
  );
}

export const TH = "px-5 py-3 text-left text-xs font-semibold tracking-wide text-ink-muted";
export const TD = "px-5 py-3.5 align-middle";
export const TR = "border-t border-line";

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-ink-muted">{children}</p>;
}

/**
 * Changes stay on this page in the design phase. The toast says so every time,
 * so nobody mistakes a sample edit for a saved one.
 */
export function useDemoToast() {
  const show = useCallback((m: string) => {
    toast.success(m, { description: "Жишээ горим: хадгалагдаагүй.", duration: 3200 });
  }, []);
  // the shadcn <Toaster /> in the root layout draws it; nothing to render here
  return [null, show] as const;
}

/** Underline tabs (shadcn Tabs) for a narrow column: one row, count after each label. Sits flush on the panel's divider. */
export function FilterTabs<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; label: string; n?: number }[];
  label: string;
  className?: string;
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)} className={className}>
      <TabsList variant="line" aria-label={label} className="h-auto w-full justify-start gap-4 rounded-none p-0 group-data-[orientation=horizontal]/tabs:h-auto">
        {options.map((o) => (
          <TabsTrigger
            key={o.v}
            value={o.v}
            className="h-auto flex-none rounded-none px-0 pt-1.5 pb-2.5 text-xs font-semibold text-ink-muted hover:text-navy data-[state=active]:text-navy after:-bottom-px after:bg-royal group-data-[orientation=horizontal]/tabs:after:bottom-[-1px]"
          >
            {o.label}
            {o.n !== undefined && <span className="tabular-nums opacity-70">{o.n}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

/** A single-choice row of filter chips (shadcn ToggleGroup). They filter one list in place. */
export function FilterChips<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; label: string; n?: number }[];
  label: string;
}) {
  return (
    <ToggleGroup type="single" value={value} onValueChange={(v) => v && onChange(v as T)} aria-label={label} spacing={6} className="flex-wrap">
      {options.map((o) => (
        <ToggleGroupItem
          key={o.v}
          value={o.v}
          className="h-auto rounded-[6px] px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-canvas hover:text-navy data-[state=on]:bg-navy data-[state=on]:text-white data-[state=on]:hover:bg-navy"
        >
          {o.label}
          {o.n !== undefined && <span className="ml-1.5 tabular-nums opacity-70">{o.n}</span>}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
