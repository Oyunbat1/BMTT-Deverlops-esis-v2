import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CodeTabs, CopyButton } from "@/components/CodeTabs";
import { TryIt } from "@/components/TryIt";
import { Icon } from "@/components/icons";
import { AccessBadge, MethodBadge, TextLink } from "@/components/ui";
import { APIS, HUB_BASE_URL, envelope, getApi, getDomain } from "@/lib/catalog";
import { LANGS, snippet } from "@/lib/snippets";

export function generateStaticParams() {
  return APIS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/apis/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const api = getApi(slug);
  return { title: api ? `${api.name} — ${api.id}` : "Олдсонгүй" };
}

const ERRORS = [
  ["200", "Амжилттай", "RESULT талбарт өгөгдөл ирнэ."],
  ["205", "Өгөгдөл олдсонгүй", "Хүсэлт зөв, гэхдээ тохирох мөр алга."],
  ["400", "Буруу хүсэлт", "Заавал бөглөх параметр дутуу эсвэл буруу төрөлтэй. RESPONSE_MESSAGE-д талбарын нэр бий."],
  ["401", "Unauthenticated", "Токен буруу, хугацаа дууссан эсвэл идэвхгүй."],
  ["403", "Хандах эрхгүй", "Энэ API-д танай байгууллагад эрх олгоогүй. Консолоос эрх хүснэ."],
  ["404", "Олдсонгүй", "Endpoint-ийн зам буруу эсвэл тухайн ID байхгүй."],
  ["500", "Серверийн алдаа", "Дахин оролдох; давтагдвал тасалбар нээнэ үү."],
];

export default function ApiPage({ params }: PageProps<"/apis/[slug]">) {
  // Suspense keeps client navigation instant: the shell streams first,
  // the params-dependent body follows (prerendered for every known slug).
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ApiDetail params={params} />
    </Suspense>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-page animate-pulse px-5 py-10 sm:px-8" aria-busy>
      <div className="h-4 w-48 rounded bg-line" />
      <div className="mt-6 h-9 w-96 max-w-full rounded bg-line" />
      <div className="mt-6 h-12 rounded-xl bg-navy-deep/80" />
      <div className="mt-10 h-64 rounded-2xl bg-white" />
    </div>
  );
}

async function ApiDetail({ params }: { params: PageProps<"/apis/[slug]">["params"] }) {
  const { slug } = await params;
  const api = getApi(slug);
  if (!api) notFound();
  const domain = getDomain(api.domain);
  const fullUrl = `${HUB_BASE_URL}${api.path}`;

  return (
    <div className="mx-auto max-w-page px-5 py-10 sm:px-8">
      <nav className="text-sm text-ink-muted" aria-label="Breadcrumb">
        <Link href="/apis" className="hover:text-royal">API каталог</Link>
        <span className="mx-2">/</span>
        <Link href={`/apis?domain=${domain.key}`} className="hover:text-royal">{domain.name}</Link>
      </nav>

      <header className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl leading-[1.15] font-extrabold tracking-tight text-navy">{api.name}</h1>
            <AccessBadge access={api.access} />
          </div>
          <p className="mt-2 max-w-2xl text-ink-muted">{api.summary}</p>
        </div>
        <dl className="flex gap-6 text-sm">
          <Meta k="API ID" v={api.id} />
          <Meta k="Хувилбар" v={api.version} />
          <Meta k="p95" v={`${api.p95ms} ms`} />
        </dl>
      </header>

      <div className="mt-6 flex items-start gap-3 rounded-xl bg-navy-deep px-4 py-3 sm:items-center">
        <MethodBadge method={api.method} size="md" onDark />
        <code className="min-w-0 flex-1 font-mono text-sm leading-7 break-all text-white sm:truncate sm:break-normal">
          <span className="hidden text-on-dark-muted sm:inline">{HUB_BASE_URL}</span>
          {api.path}
        </code>
        <CopyButton text={fullUrl} label="URL хуулах" what="URL" />
      </div>
      <a
        href={`/api/openapi/${api.slug}`}
        download={`esis-openapi-${api.slug}.json`}
        className="focus-ring mt-3 mr-5 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-royal hover:underline"
      >
        <Download className="size-4" aria-hidden />
        Энэ API-ийн OpenAPI файл татах
      </a>
      <a href="#try" className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-royal lg:hidden">
        Туршиж үзэх рүү шилжих
        <Icon name="arrow" className="size-4 rotate-90" />
      </a>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-12">
          <Section title="Нэвтрэлт">
            <p className="text-sm leading-6 text-ink-muted">
              Консолоос авсан байгууллагын токеныг <code className="rounded bg-tint px-1.5 py-0.5 font-mono text-sm text-navy">Authorization: Bearer</code> толгойд
              илгээнэ.
              {api.access !== "open" && " Энэ API-г дуудахын өмнө консолоос эрх хүсэх шаардлагатай."}
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Хуучин интеграциуд <code className="font-mono">x-access-token</code> толгойг ашиглаж болно.
            </p>
          </Section>

          <Section title="Параметрүүд">
            {api.params.length === 0 ? (
              <p className="text-sm text-ink-muted">Параметргүй.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-canvas text-xs text-ink-muted">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Нэр</th>
                      <th className="px-4 py-2.5 font-medium">Байршил</th>
                      <th className="px-4 py-2.5 font-medium">Төрөл</th>
                      <th className="px-4 py-2.5 font-medium">Тайлбар</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {api.params.map((p) => (
                      <tr key={p.name}>
                        <td className="px-4 py-3 font-mono text-sm text-navy">
                          {p.name}
                          {p.required && (
                            <>
                              <span className="ml-1 text-err" aria-hidden>*</span>
                              <span className="sr-only">(заавал)</span>
                            </>
                          )}
                        </td>
                        <td className="px-4 py-3 text-ink-muted">{p.in === "path" ? "зам" : p.in}</td>
                        <td className="px-4 py-3 font-mono text-sm text-royal">{p.type}</td>
                        <td className="px-4 py-3 text-ink-muted">
                          {p.desc}
                          {p.example !== undefined && (
                            <span className="mt-0.5 block font-mono text-xs text-ink-muted">жишээ: {String(p.example)}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          <Section title="Жишээ хүсэлт">
            <CodeTabs tabs={LANGS.map((l) => ({ key: l.key, label: l.label, code: snippet(api, l.key) }))} />
          </Section>

          <Section title="Хариу">
            <CodeTabs tabs={[{ key: "200", label: "200 application/json", code: JSON.stringify(envelope(api.sampleResult), null, 2) }]} />
          </Section>

          <Section title="Хариуны кодууд">
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {ERRORS.map(([code, label, desc]) => (
                <li key={code} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-3 text-sm sm:flex-nowrap">
                  <span className={`w-10 shrink-0 font-mono font-semibold ${code.startsWith("2") ? "text-ok" : code === "500" ? "text-err" : "text-warn"}`}>{code}</span>
                  <span className="w-32 shrink-0 font-medium text-navy sm:w-40">{label}</span>
                  <span className="text-ink-muted">{desc}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <aside id="try" className="min-w-0 scroll-mt-24 space-y-5 lg:sticky lg:top-24 lg:self-start">
          <TryIt slug={api.slug} params={api.params} />
          {api.access !== "open" && (
            <div className="rounded-2xl border border-royal/20 bg-tint p-5">
              <p className="text-sm font-semibold text-navy">Эрх хэрэгтэй</p>
              <p className="mt-1 text-sm leading-6 text-ink-muted">
                {api.access === "restricted"
                  ? "Энэ API ЕБС эсвэл СӨБ гэрээ байгуулсан байгууллагад нээгдэнэ."
                  : "Консолоос хүсэлт илгээнэ. БМТТ баталгаажуулсны дараа нээгдэнэ."}
              </p>
              <div className="mt-3">
                <TextLink href="/console#access">{api.access === "restricted" ? "Гэрээний хүсэлт" : "Эрх хүсэх"}</TextLink>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold text-navy">{title}</h2>
      {children}
    </section>
  );
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{k}</dt>
      <dd className="mt-0.5 font-mono font-medium text-navy">{v}</dd>
    </div>
  );
}
