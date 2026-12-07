"use client";

import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import { signOut } from "@/app/actions/auth";
import { LoginDialog } from "./LoginDialog";

const NAV = [
  { href: "/apis", label: "API каталог" },
  { href: "/docs", label: "Эхлэх заавар" },
  { href: "/status", label: "Төлөв" },
];

/** Pages whose first section is the navy hero: the bar sits on it with light text until scrolled. */
const DARK_TOP = (path: string) => path === "/apis" || path === "/docs" || path === "/status";
/** Pages whose hero runs under the fixed bar (the home hero is white, so the bar keeps dark text). */
const UNDER_BAR = (path: string) => path === "/" || DARK_TOP(path);

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Two states, after aboardhr.com:
 * at the top a full-width transparent bar (logo · centred links · text link);
 * once scrolled it eases into a centred floating panel with a blurred white
 * fill and a soft layered shadow. Right side keeps v1's pair: Нэвтрэх (dialog)
 * and Хэрэглэгчийн цонх (the partner console).
 */
/** Who is signed in, if anyone: swaps Нэвтрэх for Гарах and points the window link at /admin for staff. */
export type HeaderUser = { name: string; staff: boolean } | null;

export function SiteHeader({ user = null }: { user?: HeaderUser }) {
  const path = usePathname();
  const windowHref = user?.staff ? "/admin" : "/console";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // close the mobile menu and the sign-in dialog on navigation (e.g. after signing in)
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
    setLogin(false);
  }

  const panel = scrolled || open;
  const light = DARK_TOP(path) && !panel;

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white">
        Үндсэн агуулга руу шилжих
      </a>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:pt-4" style={{ viewTransitionName: "site-header" }}>
        <div
          className={`mx-auto transition-[max-width,background-color,box-shadow,border-radius,padding,backdrop-filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            panel
              ? `max-w-[1040px] rounded-2xl ${open ? "bg-white" : "bg-[rgb(226_235_253/0.78)]"} px-2.5 shadow-[0_0_0_1px_rgb(36_86_201/0.16),0_1px_2px_rgb(26_54_117/0.10),0_12px_32px_-12px_rgb(26_54_117/0.35)] backdrop-blur-xl backdrop-saturate-150`
              : "max-w-full rounded-none bg-transparent px-2 sm:px-4"
          }`}
        >
          <div
            className={`grid grid-cols-[1fr_auto] items-center transition-[height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-cols-[1fr_auto_1fr] ${
              panel ? "h-[58px]" : "h-16"
            }`}
          >
            {/* Brand: the bare BMTT mark + wordmark. White on the navy hero, brand blue once scrolled. */}
            <Link href="/" className="focus-ring flex min-w-0 items-center gap-2.5 justify-self-start rounded-lg" aria-label="ESIS Developers нүүр">
              <Image
                src="/brand/bmtt-mark-blue.png"
                alt=""
                width={36}
                height={36}
                priority
                className={`size-9 shrink-0 transition-[filter] duration-500 ease-out ${light ? "brightness-0 invert" : ""}`}
              />
              <span className="flex min-w-0 flex-col leading-none md:max-lg:hidden">
                <span className={`truncate text-sm font-bold tracking-tight transition-colors duration-500 ${light ? "text-white" : "text-navy"}`}>
                  ESIS Developers
                </span>
                <span className={`mt-1 truncate text-xs transition-colors duration-500 ${light ? "text-on-dark-muted" : "text-ink-muted"}`}>
                  БМТТ-ийн HUB
                </span>
              </span>
            </Link>

            <nav aria-label="Үндсэн цэс" className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => {
                const active = path === n.href || path.startsWith(`${n.href}/`);
                const tone = light
                  ? active
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                  : active
                    ? "text-navy"
                    : "text-ink/60 hover:text-navy";
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`focus-ring rounded-lg px-3.5 py-1.5 text-base font-medium transition-colors duration-500 ${tone}`}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 justify-self-end">
              {/* the v1 pair: sign in, and the partner's own window */}
              <div className="hidden items-center gap-1.5 md:flex">
                {user ? (
                  <form action={signOut}>
                    <button
                      type="submit"
                      title={user.name}
                      className={`focus-ring inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-base font-medium whitespace-nowrap transition-colors duration-500 ${
                        light ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-ink/70 hover:bg-tint hover:text-navy"
                      }`}
                    >
                      <LogOut className="size-4" aria-hidden />
                      Гарах
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLogin(true)}
                    className={`focus-ring inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-base font-medium whitespace-nowrap transition-colors duration-500 ${
                      light ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-ink/70 hover:bg-tint hover:text-navy"
                    }`}
                  >
                    <LogIn className="size-4" aria-hidden />
                    Нэвтрэх
                  </button>
                )}
                <Link
                  href={windowHref}
                  data-fluid={light ? "tint" : ""}
                  className={`focus-ring inline-flex h-10 items-center gap-2 rounded-full px-4 text-base font-semibold whitespace-nowrap transition-colors duration-500 ${
                    light
                      ? "bg-white text-royal shadow-[0_1px_2px_rgb(11_26_61/0.2)] hover:bg-[#eef3fd]"
                      : "bg-royal text-white shadow-[0_1px_2px_rgb(11_26_61/0.2),0_4px_12px_-4px_rgb(36_86_201/0.6)] hover:bg-[#1c45a6]"
                  }`}
                >
                  <LayoutGrid className="size-4" aria-hidden />
                  Хэрэглэгчийн цонх
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Цэс хаах" : "Цэс нээх"}
                className={`focus-ring grid size-10 place-items-center rounded-xl transition-colors md:hidden ${
                  light ? "text-white hover:bg-white/10" : "text-navy hover:bg-tint"
                }`}
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                  <motion.path initial={false} animate={{ d: open ? "M6 6 L18 18" : "M4 8 L20 8" }} transition={{ duration: 0.3, ease: EASE }} />
                  <motion.path initial={false} animate={{ d: open ? "M6 18 L18 6" : "M4 16 L20 16" }} transition={{ duration: 0.3, ease: EASE }} />
                </svg>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id="mobile-menu"
                key="menu"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="overflow-hidden md:hidden"
              >
                <nav aria-label="Үндсэн цэс (гар утас)" className="flex flex-col gap-0.5 border-t border-line px-1 pt-2 pb-3">
                  {NAV.map((n) => {
                    const active = path === n.href || path.startsWith(`${n.href}/`);
                    return (
                      <Link
                        key={n.href}
                        href={n.href}
                        aria-current={active ? "page" : undefined}
                        className={`focus-ring rounded-lg px-3 py-2.5 text-base font-medium ${
                          active ? "bg-tint text-navy" : "text-ink/70 hover:bg-tint hover:text-navy"
                        }`}
                      >
                        {n.label}
                      </Link>
                    );
                  })}
                  <div className="mt-2 grid gap-2">
                    {user ? (
                      <form action={signOut} className="grid">
                        <button
                          type="submit"
                          className="focus-ring inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-white text-base font-semibold text-navy"
                        >
                          <LogOut className="size-4" aria-hidden />
                          Гарах
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          setLogin(true);
                        }}
                        className="focus-ring inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-white text-base font-semibold text-navy"
                      >
                        <LogIn className="size-4" aria-hidden />
                        Нэвтрэх
                      </button>
                    )}
                    <Link
                      href={windowHref}
                      data-fluid=""
                      className="focus-ring inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-royal text-base font-semibold text-white"
                    >
                      <LayoutGrid className="size-4" aria-hidden />
                      Хэрэглэгчийн цонх
                    </Link>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
      <LoginDialog open={login} onOpenChange={setLogin} />
      {/* other pages need room under the fixed bar; full-bleed heroes run underneath it */}
      {!UNDER_BAR(path) && <div aria-hidden className="h-[76px] sm:h-20" />}
    </MotionConfig>
  );
}
