import Link from "next/link";
import { DomainIcon, Icon } from "@/components/icons";
import { GuideFlight } from "@/components/landing/GuideFlight";
import { HeroMap } from "@/components/landing/map/HeroMap";
import { PartnerMarquee } from "@/components/landing/PartnerMarquee";
import { Reveal, Stagger, StaggerItem } from "@/components/landing/Reveal";
import { ButtonLink, SectionTitle, TextLink } from "@/components/ui";
import { Card } from "@/components/ui/card";
import { APIS, DOMAINS, HUB_BASE_URL, countByDomain } from "@/lib/catalog";
import { PARTNERS } from "@/lib/partners";

const ENVELOPE = `{
  "SUCCESS_CODE": 200,
  "RESPONSE_MESSAGE": "Амжилттай",
  "RESULT": [
    { "STUDENT_GROUP_ID": 482113, "NAME": "8А", "GRADE": 8 }
  ]
}`;

const FIELDS = [
  { name: "SUCCESS_CODE", body: "HTTP статустай ижил. 205 нь алдаа биш: хүсэлт зөв, тохирох өгөгдөл алга." },
  { name: "RESPONSE_MESSAGE", body: "Хэрэглэгчид шууд харуулж болох монгол тайлбар." },
  { name: "RESULT", body: "Өгөгдөл өөрөө. Олдоогүй эсвэл алдаатай үед хоосон мөр." },
];

/** Stripe-style page frame: one content column with hairline guide rails. */
const COL = "mx-auto w-full max-w-page px-6 sm:px-12 lg:px-16";

export default function Home() {
  const counts = countByDomain();
  return (
    <div className="relative bg-white">
      {/* Guide rails through the whole page */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-full max-w-page -translate-x-1/2 border-x border-[rgb(127_140_170/0.22)] md:block" aria-hidden />

      {/* Hero — Mongolia, with every aimag's requests arriving at the Ulaanbaatar HUB */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_55%,var(--color-canvas)_100%)] text-navy">
        <div className={`${COL} relative grid items-center gap-x-10 gap-y-14 pt-36 pb-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:pt-44 lg:pb-32`}>
          <Stagger className="min-w-0">
            <StaggerItem>
              <h1 className="text-[2.5rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance sm:text-[3.5rem]">
                Боловсролын өгөгдөлд нэг токеноор холбогдоно
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="measure mt-6 text-lg leading-8 text-pretty text-ink-muted">
                Сургууль, цэцэрлэг, эрүүл мэнд, номын сан, санхүүгийн мэдээллийг түнш систем танай руу аюулгүй, нэг стандартаар
                дамжуулах Боловсролын Мэдээллийн Технологийн Төвийн албан ёсны HUB.
              </p>
            </StaggerItem>
            <StaggerItem className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/apis" arrow>
                API каталог үзэх
              </ButtonLink>
              <ButtonLink href="/docs" variant="outline">
                Эхлэх заавар
              </ButtonLink>
            </StaggerItem>
            <StaggerItem>
              <p className="mt-10 max-w-md border-t border-line pt-5 text-sm leading-6 text-ink-muted">
                HUB v2 одоогоор 200 гаруй хамгаалагдсан endpoint ажиллуулдаг. Эдгээрээс{" "}
                <span className="font-semibold text-navy">{APIS.length}</span>-ыг каталогт баримтжуулаад байна.
              </p>
            </StaggerItem>
          </Stagger>
          <Reveal delay={0.2} className="min-w-0 lg:-mr-6 xl:-mr-10">
            <HeroMap />
          </Reveal>
        </div>
      </section>

      {/* Connected systems — endless strip */}
      <section className="border-b border-line bg-canvas py-10" aria-label="HUB-д холбогдсон системүүд">
        <p className={`${COL} mb-6 text-sm font-medium text-ink-muted`}>HUB v2-оор өгөгдлөө солилцдог системүүд</p>
        <div className="mx-auto max-w-page">
          <PartnerMarquee partners={PARTNERS} />
        </div>
      </section>

      {/* How to connect — cards flying through depth */}
      <GuideFlight baseUrl={HUB_BASE_URL} />

      {/* Domain index — rows an engineer can scan, not tiles */}
      <section className="border-y border-line bg-white" aria-labelledby="domains">
        <div className={`${COL} py-20 sm:py-24`}>
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle id="domains" title="Салбарын системүүд нэг HUB-д" lead="ЕСИС, ЭМХТ, Сангийн яам болон бусад системийн өгөгдлийг домэйноор нь ангилсан." />
            <TextLink href="/apis">Каталогийг бүтнээр нь үзэх</TextLink>
          </Reveal>
          <ul className="mt-12 grid border-t border-line md:grid-cols-2 md:gap-x-12">
            {DOMAINS.map((d, i) => {
              const sample = APIS.find((a) => a.domain === d.key);
              return (
                <li key={d.key} className="min-w-0 border-b border-line">
                  <Reveal delay={(i % 2) * 0.06}>
                    <Link href={`/apis?domain=${d.key}`} className="focus-ring group flex items-start gap-4 rounded-lg py-5 transition-colors hover:bg-tint/50 sm:px-2">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-royal transition-colors group-hover:bg-royal group-hover:text-white">
                        <DomainIcon name={d.icon} className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold text-navy">{d.name}</span>
                          <span className="shrink-0 text-xs text-ink-muted tabular-nums">{counts.get(d.key) ?? 0} API</span>
                        </span>
                        <span className="mt-0.5 block text-sm text-ink-muted">{d.blurb}</span>
                        {sample && <span className="mt-2 block truncate font-mono text-xs text-[#06618a]">{sample.path}</span>}
                      </span>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* One response shape */}
      <section className="bg-canvas" aria-labelledby="envelope">
        <div className={`${COL} grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2`}>
          <Reveal className="min-w-0">
            <SectionTitle id="envelope" title="Бүх API нэг бүтэцтэй хариулна" lead="Домэйн бүрт тусдаа parser бичих шаардлагагүй. Гурван талбар, бүх endpoint дээр ижил." />
            <dl className="mt-10 space-y-6">
              {FIELDS.map((f) => (
                <div key={f.name} className="grid gap-1 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="font-mono text-sm font-medium text-navy">{f.name}</dt>
                  <dd className="text-sm leading-6 text-ink-muted">{f.body}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10">
              <TextLink href="/docs#envelope">Хариуны кодуудын тайлбар</TextLink>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="min-w-0">
            <Card className="gap-0 overflow-hidden rounded-2xl border-0 bg-navy-deep py-0 shadow-raised ring-0">
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3 font-mono text-xs text-on-dark-muted">
                <span className="rounded bg-sky/15 px-1.5 py-0.5 font-medium text-sky">GET</span>
                <span className="min-w-0 truncate">/svc/api/hub/v2/classes/2026-2027</span>
                <span className="ml-auto text-[#7ee2a8]">200</span>
              </div>
              <pre className="overflow-x-auto p-6 font-mono text-sm leading-6 text-[#d6e4ff]">{ENVELOPE}</pre>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* Close — who runs this and how to reach them */}
      <section className="border-t border-line bg-white py-20 sm:py-24">
        <div className={COL}>
          <Reveal>
            <div className="bg-brand-deep relative overflow-hidden rounded-3xl text-white">
              <div className="relative grid gap-10 px-8 py-12 sm:px-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
                <div>
                  <span className="block h-1 w-10 rounded bg-gold" aria-hidden />
                  <h2 className="mt-5 text-3xl leading-[1.15] font-extrabold tracking-tight text-balance sm:text-4xl">Холболтоо эхлүүлэхэд бэлэн бол</h2>
                  <p className="measure mt-3 text-pretty text-on-dark-muted">
                    Консолд нэвтэрч байгууллагаа баталгаажуулаад эхний API-даа эрх хүсээрэй. Асуулт гарвал консолын санал хүсэлтээр
                    БМТТ-ийн инженертэй шууд холбогдоно.
                  </p>
                </div>
                <div className="flex flex-col gap-4 lg:items-end">
                  <div className="flex flex-wrap gap-3">
                    <ButtonLink href="/console" variant="light" arrow>
                      Консол руу нэвтрэх
                    </ButtonLink>
                    <ButtonLink href="/console#support" variant="ghost">
                      Санал хүсэлт илгээх
                    </ButtonLink>
                  </div>
                  <p className="flex items-start gap-2 text-sm text-on-dark-muted lg:text-right">
                    <Icon name="building" className="mt-0.5 size-4 shrink-0" />
                    Сүхбаатар дүүрэг, 1-р хороо, Нарны зам-87, 6 давхар
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
