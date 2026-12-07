import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { Logo } from "./ui";

/** Same inset as the home page column, so the footer lines up with the closing card above it. */
const COL = "mx-auto w-full max-w-page px-6 sm:px-12 lg:px-16";

const DEVELOPER: [string, string][] = [
  ["/apis", "API каталог"],
  ["/docs", "Эхлэх заавар"],
  ["/status", "Үйлчилгээний төлөв"],
];

const PARTNER: [string, string][] = [
  ["/console", "Консол"],
  ["/console#access", "Эрх хүсэх"],
  ["/console#support", "Санал хүсэлт"],
];

export function SiteFooter() {
  return (
    <footer className="bg-brand-deep text-white">
      <div className={`${COL} grid grid-cols-2 gap-x-6 gap-y-12 py-16 lg:grid-cols-[minmax(0,1.5fr)_auto_auto_minmax(0,1.2fr)] lg:gap-x-14 lg:py-20`}>
        <div className="col-span-2 lg:col-span-1 lg:pr-6">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-base leading-7 text-on-dark-muted">
            Боловсролын салбарын мэдээллийн системүүдийг нэг стандарт, нэг токеноор холбох албан ёсны хөгжүүлэгчийн портал.
          </p>
          <Link
            href="/status"
            className="focus-ring mt-6 inline-flex h-10 items-center gap-2.5 rounded-full bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
          >
            <span className="size-2 rounded-full bg-ok-fill" aria-hidden />
            Үйлчилгээний төлөв
            <ArrowUpRight className="size-4 text-on-dark-muted" aria-hidden />
          </Link>
        </div>

        <FooterCol title="Хөгжүүлэгч" links={DEVELOPER} />
        <FooterCol title="Түнш байгууллага" links={PARTNER} />

        <div className="col-span-2 lg:col-span-1">
          <h2 className="text-xs font-semibold tracking-[0.08em] text-on-dark-muted uppercase">Холбоо барих</h2>
          <address className="mt-5 space-y-3 text-sm leading-6 text-white not-italic">
            <p className="font-semibold">Боловсролын Мэдээллийн Технологийн Төв</p>
            <p className="flex gap-2.5 text-on-dark-muted">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>Сүхбаатар дүүрэг, 1-р хороо, Нарны зам-87, 6 давхар</span>
            </p>
          </address>
        </div>
      </div>

      <div className="bg-navy-deep">
        <div className={`${COL} flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-on-dark-muted`}>
          <span>© 2026 БМТТ. Бүх эрх хуулиар хамгаалагдсан.</span>
          <a href="https://esis.edu.mn" className="focus-ring flex items-center gap-2 rounded text-white/90 transition-colors hover:text-white">
            <span className="h-0.5 w-6 bg-gold" aria-hidden />
            esis.edu.mn
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xs font-semibold tracking-[0.08em] whitespace-nowrap text-on-dark-muted uppercase">{title}</h2>
      <ul className="mt-5 space-y-3">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="focus-ring -mx-1 rounded px-1 text-sm whitespace-nowrap text-white transition-colors hover:text-gold">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
