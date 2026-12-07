"use client";

import { ExternalLink, LayoutDashboard, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SECTION_GROUPS, type AdminSection } from "@/lib/admin-sections";
import { ROLE_LABEL, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { SECTION_ICON } from "./section-icons";


type User = { name: string; username: string; role: Role };

function Nav({ sections, onNavigate }: { sections: AdminSection[]; onNavigate?: () => void }) {
  const path = usePathname();
  const item = (href: string, label: string, Icon: LucideIcon) => {
    const active = path === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "focus-ring flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active ? "bg-tint text-royal" : "text-ink/75 hover:bg-canvas hover:text-navy",
        )}
      >
        <Icon className={cn("size-4 shrink-0", active ? "text-royal" : "text-ink-muted")} aria-hidden />
        <span className="truncate">{label}</span>
      </Link>
    );
  };
  return (
    <nav aria-label="Удирдлагын цэс" className="space-y-5">
      <div>{item("/admin", "Хянах самбар", LayoutDashboard)}</div>
      {SECTION_GROUPS.map((g) => {
        const list = sections.filter((s) => s.group === g);
        if (!list.length) return null;
        return (
          <div key={g}>
            <p className="mb-1.5 px-3 text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase">{g}</p>
            <div className="space-y-0.5">{list.map((s) => item(`/admin/${s.slug}`, s.label, SECTION_ICON[s.icon]))}</div>
          </div>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="focus-ring flex items-center gap-2.5 rounded-lg">
      <Image src="/brand/bmtt-mark-blue.png" alt="" width={34} height={34} className="size-8.5" />
      <span className="leading-none">
        <span className="block text-sm font-bold tracking-tight text-navy">ESIS Developers</span>
        <span className="mt-1 block text-xs text-ink-muted">Удирдлагын цонх</span>
      </span>
    </Link>
  );
}

export function AdminFrame({ user, sections, children }: { user: User; sections: AdminSection[]; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <div className="flex min-h-dvh w-full">
      {/* sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[268px] shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-16 items-center px-5">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto px-3 pt-2 pb-6">
          <Nav sections={sections} />
        </div>
        <div className="border-t border-line p-3">
          <Link href="/" className="focus-ring flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-canvas hover:text-navy">
            <ExternalLink className="size-3.5" aria-hidden />
            Нийтийн сайт руу
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-[rgb(255_255_255/0.85)] px-4 backdrop-blur-md sm:px-6">
          <Button type="button" variant="ghost" size="icon-lg" onClick={() => setOpen(true)} className="rounded-xl text-navy hover:bg-tint lg:hidden" aria-label="Цэс нээх" aria-expanded={open} aria-controls="admin-drawer">
            <Menu className="size-5" aria-hidden />
          </Button>
          <div className="lg:hidden">
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <StatusBadge tone="warn">Жишээ өгөгдөл</StatusBadge>
            </span>
            <div className="flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1 ring-1 ring-line">
              <span className="grid size-8 place-items-center rounded-full bg-navy text-sm font-bold text-white" aria-hidden>
                {initial}
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-semibold text-navy">{user.name}</span>
                <span className="block text-xs text-ink-muted">{ROLE_LABEL[user.role]}</span>
              </span>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="lg" className="h-10 rounded-xl px-3 font-semibold text-ink/70 hover:bg-tint hover:text-navy">
                <LogOut className="size-4" aria-hidden />
                <span className="hidden sm:inline">Гарах</span>
              </Button>
            </form>
          </div>
        </header>

        <main id="main" className="relative isolate min-w-0 flex-1">
          <Backdrop />
          {children}
        </main>
      </div>

      {/* mobile drawer */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" id="admin-drawer" showCloseButton={false} className="w-[290px] max-w-[85vw] gap-0 p-0 shadow-pop sm:max-w-[290px] lg:hidden">
          <SheetTitle className="sr-only">Удирдлагын цэс</SheetTitle>
          <SheetDescription className="sr-only">Удирдлагын цонхны хэсгүүд</SheetDescription>
          <div className="flex h-16 items-center justify-between px-4">
            <Brand />
            <SheetClose asChild>
              <Button type="button" variant="ghost" size="icon-lg" className="rounded-xl text-navy hover:bg-tint" aria-label="Цэс хаах">
                <X className="size-5" aria-hidden />
              </Button>
            </SheetClose>
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-6">
            <Nav sections={sections} onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** Placeholder while the session is read: the same frame, no names. */
export function AdminFrameFallback() {
  return (
    <div className="flex min-h-dvh w-full">
      <aside className="hidden w-[268px] shrink-0 border-r border-line bg-white lg:block">
        <div className="flex h-16 items-center px-5">
          <Brand />
        </div>
        <div className="space-y-2 px-5 pt-4">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="h-8 animate-pulse rounded-lg bg-canvas" />
          ))}
        </div>
      </aside>
      <div className="flex-1">
        <div className="h-16 border-b border-line bg-white" />
        <div className="mx-auto max-w-[1440px] space-y-4 px-8 py-10">
          <div className="h-8 w-72 animate-pulse rounded-lg bg-white" />
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}

/** The real BMTT mark as a soft watermark, top-right, behind the page content. Never intercepts input. */
function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] overflow-hidden" aria-hidden>
      <div
        className="absolute -top-20 -right-16 size-[720px] bg-[url('/brand/bmtt-mark-blue.png')] bg-contain bg-no-repeat opacity-[0.22]"
      />
    </div>
  );
}
