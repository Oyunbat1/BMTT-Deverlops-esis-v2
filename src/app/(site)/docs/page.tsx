import type { Metadata } from "next";
import Link from "next/link";
import { CodeTabs } from "@/components/CodeTabs";
import { Icon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { HUB_BASE_URL } from "@/lib/catalog";

export const metadata: Metadata = { title: "Эхлэх заавар" };

const TOC = [
  ["access", "1. Эрх авах"],
  ["token", "2. Токен хадгалах"],
  ["first-call", "3. Анхны хүсэлт"],
  ["envelope", "4. Хариуны бүтэц"],
  ["limits", "5. Хязгаар, дахин оролдлого"],
] as const;

export default function DocsPage() {
  return (
    <>
      <PageHero
        title="Анхны хүсэлтээ илгээх"
        lead="Бүртгэлээс эхний амжилттай хүсэлт хүртэлх таван алхам. Байгууллага тань баталгаажсан бол 3-р алхмаас эхэлнэ үү."
      />
      <div className="mx-auto grid max-w-page gap-12 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="min-w-0 text-sm lg:sticky lg:top-24 lg:self-start" aria-label="Агуулга">
          <p className="font-semibold text-navy">Энэ хуудсанд</p>
          <ul className="mt-3 space-y-1 border-l border-line">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-ink-muted hover:border-royal hover:text-navy">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="measure min-w-0 space-y-14 text-base leading-7 text-ink-muted">
          <Step id="access" title="1. Эрх авах">
            <p>
              <Link href="/console" className="font-semibold text-royal underline-offset-4 hover:underline">Консолд</Link> ESIS SSO-оор нэвтэрч байгууллагаа
              баталгаажуулна. Баталгаажмагц байгууллагын токен олгогдох бөгөөд нээлттэй API-г шууд дуудах боломжтой болно.
            </p>
            <p>
              Бусад API-д <Link href="/apis" className="font-semibold text-royal underline-offset-4 hover:underline">каталогоос</Link> тус бүрт нь эрх
              хүснэ. «Гэрээгээр» гэсэн API-уудад эхлээд консолын «Гэрээ» хэсгээс ЕБС эсвэл СӨБ гэрээний хүсэлт илгээнэ.
            </p>
          </Step>

          <Step id="token" title="2. Токен хадгалах">
            <p>Токен консолын «API токен» хэсэгт гарна. Нэг токен танай байгууллагад олгосон бүх эрхийг агуулна. Үүнийг зөвхөн сервер талын орчны хувьсагчид хадгална:</p>
            <CodeTabs tabs={[{ key: "env", label: ".env", code: "ESIS_TOKEN=esis_live_xxxxxxxxxxxxxxxx" }]} />
            <Callout>
              Токеныг браузер, мобайл апп, git репозиторид бүү хийгээрэй. Алдагдсан гэж сэжиглэвэл консолоос нэн даруй шинэчил.
            </Callout>
          </Step>

          <Step id="first-call" title="3. Анхны хүсэлт">
            <p>Байгууллагын мэдээллийн API нээлттэй тул нэмэлт эрх хүлээлгүйгээр, 1-р алхамд авсан токеноороо шууд дуудна:</p>
            <CodeTabs
              tabs={[
                { key: "curl", label: "cURL", code: `curl "${HUB_BASE_URL}/org/info/2047993" \\\n  -H "Authorization: Bearer $ESIS_TOKEN"` },
                {
                  key: "js",
                  label: "Node.js",
                  code: `const res = await fetch("${HUB_BASE_URL}/org/info/2047993", {\n  headers: { Authorization: \`Bearer \${process.env.ESIS_TOKEN}\` },\n});\nconsole.log(await res.json());`,
                },
              ]}
            />
          </Step>

          <Step id="envelope" title="4. Хариуны бүтэц">
            <p>Бүх API ижил бүтэцтэй хариу буцаана. HTTP статус ба <code className="font-mono text-navy">SUCCESS_CODE</code> ижил байна.</p>
            <CodeTabs
              tabs={[
                {
                  key: "json",
                  label: "JSON",
                  code: `{\n  "SUCCESS_CODE": 200,          // 200 | 205 | 401 | 403 | 500\n  "RESPONSE_MESSAGE": "Амжилттай",\n  "RESULT": { ... }             // өгөгдөл, эсвэл ""\n}`,
                },
              ]}
            />
            <p><code className="font-mono text-navy">205</code> нь алдаа биш — хүсэлт зөв, гэхдээ тохирох өгөгдөл олдоогүйг илтгэнэ.</p>
          </Step>

          <Step id="limits" title="5. Хязгаар, дахин оролдлого">
            <ul className="list-disc space-y-2 pl-5">
              <li>Эрхийн шалгалт кэшлэгддэг тул шинээр олгосон эрх хэдэн минутын дараа идэвхжиж болно.</li>
              <li><code className="font-mono text-navy">5xx</code> дээр exponential backoff-оор (1с, 2с, 4с) 3 хүртэл удаа дахин оролдоно.</li>
              <li>Бичих (POST) API-г дахин илгээхийн өмнө тухайн API-ын баримтаас давхардал үүсэх эсэхийг шалгана.</li>
              <li>Асуудал гарвал консолын «Санал хүсэлт» хэсэгт хүсэлтийн цаг, API ID-тай тасалбар нээнэ.</li>
            </ul>
          </Step>
        </article>
      </div>
    </>
  );
}

function Step({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <h2 className="text-2xl leading-[1.2] font-extrabold tracking-tight text-navy">{title}</h2>
      {children}
    </section>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-warn-fill/40 bg-gold/10 px-4 py-3 text-sm text-warn">
      <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
