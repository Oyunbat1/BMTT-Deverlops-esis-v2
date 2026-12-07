import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ADMIN_COL } from "@/components/admin/layout";
import { SECTION_ICON } from "@/components/admin/section-icons";
import { ISSUES_SAMPLE, PARTNERS_SAMPLE } from "@/lib/admin-sample";
import { SECTION_GROUPS, sectionsFor } from "@/lib/admin-sections";
import { APIS } from "@/lib/catalog";
import { ROLE_LABEL } from "@/lib/roles";
import { requireStaff } from "@/lib/session";

export default function AdminHome() {
  return (
    <Suspense fallback={<div className={`${ADMIN_COL} h-96 animate-pulse`} />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const user = await requireStaff("/admin");
  const sections = sectionsFor(user.role);
  const pending = PARTNERS_SAMPLE.filter((p) => p.status === "pending").length;
  const fresh = ISSUES_SAMPLE.filter((i) => i.status === "submitted").length;

  const kpis = [
    { label: "Каталог дахь API", value: APIS.length, href: "/admin/edit-api" },
    { label: "Хүлээгдэж буй эрхийн хүсэлт", value: pending, href: "/admin/access" },
    { label: "Шинэ санал хүсэлт", value: fresh, href: user.role === "admin" ? "/admin/issues" : null },
    { label: "Идэвхтэй түнш", value: PARTNERS_SAMPLE.filter((p) => p.status === "granted").length, href: "/admin/user-roles" },
  ];

  return (
    <div className={ADMIN_COL}>
      {/* greeting band, in the emblem's navy */}
      <section className="bg-brand-deep relative overflow-hidden rounded-3xl px-7 py-8 text-white sm:px-10">
        <span className="block h-1 w-10 rounded bg-gold" aria-hidden />
        <h1 className="mt-4 text-2xl leading-[1.2] font-extrabold tracking-tight">Сайн байна уу, {user.name}</h1>
        <p className="mt-2 text-sm text-on-dark-muted">
          {ROLE_LABEL[user.role]} эрхээр нэвтэрсэн · {sections.length} хэсэг таньд нээлттэй
        </p>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => {
          const body = (
            <>
              <p className="text-sm font-medium text-ink-muted">{k.label}</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-navy tabular-nums">{k.value}</p>
            </>
          );
          return k.href ? (
            <Link key={k.label} href={k.href} className="focus-ring group relative rounded-2xl bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-raised">
              {body}
              <ArrowUpRight className="absolute top-4 right-4 size-4 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-royal" aria-hidden />
            </Link>
          ) : (
            <div key={k.label} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              {body}
            </div>
          );
        })}
      </div>

      {SECTION_GROUPS.map((g) => {
        const list = sections.filter((s) => s.group === g);
        if (!list.length) return null;
        return (
          <section key={g} className="mt-9" aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="text-sm font-semibold tracking-[0.08em] text-ink-muted uppercase">
              {g}
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((s) => {
                const Icon = SECTION_ICON[s.icon];
                return (
                  <li key={s.slug}>
                    <Link
                      href={`/admin/${s.slug}`}
                      className="focus-ring group flex h-full items-start gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-line transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-raised hover:ring-royal/30"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-royal transition-colors group-hover:bg-royal group-hover:text-white">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-navy">{s.label}</span>
                        <span className="mt-0.5 block text-sm leading-5 text-ink-muted">{s.desc}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
