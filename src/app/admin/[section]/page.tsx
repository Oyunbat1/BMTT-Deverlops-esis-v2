import { Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ADMIN_COL } from "@/components/admin/layout";
import { SECTION_SCREENS } from "@/components/admin/sections";
import { ADMIN_SECTIONS, getSection } from "@/lib/admin-sections";
import { requireStaff } from "@/lib/session";

export function generateStaticParams() {
  return ADMIN_SECTIONS.map((s) => ({ section: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/admin/[section]">): Promise<Metadata> {
  const s = getSection((await params).section);
  return { title: s?.label ?? "Олдсонгүй" };
}

export default function SectionPage({ params }: PageProps<"/admin/[section]">) {
  return (
    <Suspense fallback={<div className={`${ADMIN_COL} h-96 animate-pulse`} />}>
      <Gate params={params} />
    </Suspense>
  );
}

/** Editors see six sections; the other six answer with a clear "no access". */
async function Gate({ params }: { params: PageProps<"/admin/[section]">["params"] }) {
  const { section: slug } = await params;
  const s = getSection(slug);
  if (!s) notFound();
  const user = await requireStaff(`/admin/${slug}`);
  if (!s.roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-tint text-royal">
          <Lock className="size-5" aria-hidden />
        </span>
        <h1 className="mt-5 text-xl font-extrabold text-navy">Энэ хэсэгт эрх хүрэхгүй байна</h1>
        <p className="mt-2 text-sm text-ink-muted">«{s.label}» хэсгийг зөвхөн админ ашиглана.</p>
        <Link href="/admin" className="focus-ring mt-6 inline-flex h-10 items-center rounded-xl bg-royal px-4 text-sm font-semibold text-white hover:bg-[#1c45a6]">
          Хянах самбар руу
        </Link>
      </div>
    );
  }
  const Screen = SECTION_SCREENS[slug];
  return <Screen />;
}
