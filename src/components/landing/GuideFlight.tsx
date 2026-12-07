"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Card = {
  step: string;
  tag: string;
  title: string;
  body: string;
  foot: string;
  code?: string;
  media?: { code: string; href: string; cta: string };
  /** position on the 3D stage, from centre */
  x: string;
  y: string;
};

/**
 * "How to connect" as cards flying through depth while the section is pinned:
 * the headline sits mid-stage, cards come from far behind, pass it and leave.
 * Below md or with reduced motion it is a plain grid of the same cards.
 */
export function GuideFlight({ baseUrl }: { baseUrl: string }) {
  const CARDS: Card[] = [
    {
      step: "01",
      tag: "Бүртгэл",
      title: "Байгууллагаа бүртгүүлнэ",
      body: "ESIS SSO-оор нэвтэрч байгууллагын мэдээллээ баталгаажуулна. Баталгаажмагц консолд байгууллагын токен үүснэ.",
      foot: "Консол · нэг удаа",
      x: "-27vw",
      y: "-17vh",
    },
    {
      step: "02",
      tag: "Токен",
      title: "Токеноо серверт хадгална",
      body: "Зөвхөн серверийн орчны хувьсагчид. Frontend, мобайл апп, git-д хэзээ ч бүү оруул.",
      code: "ESIS_TOKEN=esis_live_••••3f9a",
      foot: ".env · сервер тал",
      x: "22vw",
      y: "16vh",
    },
    {
      step: "03",
      tag: "Эрх",
      title: "Хэрэгтэй API-даа эрх хүснэ",
      body: "Нээлттэй API-г шууд дуудна. Бусдад консолоос хүсэлт илгээж, БМТТ баталгаажуулсны дараа нээгдэнэ.",
      foot: "Консол · API эрх",
      x: "-21vw",
      y: "19vh",
    },
    {
      step: "04",
      tag: "Анхны хүсэлт",
      title: "Bearer толгойтой дуудна",
      body: "Sandbox-д бодит өгөгдөлд хүрэхгүйгээр туршаад, дараа нь өөрийн серверээс дуудна.",
      media: {
        code: `curl ${baseUrl}/group/student/list/482113 \\\n  -H "Authorization: Bearer $ESIS_TOKEN"`,
        href: "/apis/group-student-list#try",
        cta: "Sandbox-д туршиж үзэх",
      },
      foot: "GET · API-000126",
      x: "24vw",
      y: "-15vh",
    },
    {
      step: "05",
      tag: "Хариу",
      title: "Бүх API нэг бүтэцтэй хариулна",
      body: "SUCCESS_CODE, RESPONSE_MESSAGE, RESULT. Домэйн бүрт тусдаа parser бичихгүй.",
      code: '{ "SUCCESS_CODE": 200, "RESULT": [ … ] }',
      foot: "JSON envelope",
      x: "-28vw",
      y: "-4vh",
    },
    {
      step: "06",
      tag: "Алдаа",
      title: "205 нь алдаа биш",
      body: "Хүсэлт зөв, тохирох өгөгдөл алга гэсэн үг. 401 бол токеноо, 403 бол эрхээ шалгана.",
      foot: "Хариуны кодууд",
      x: "19vw",
      y: "4vh",
    },
    {
      step: "07",
      tag: "Хяналт",
      title: "Хэрэглээгээ консолоос хянана",
      body: "Өдрийн хүсэлт, алдааны хувь, сүүлд ашигласан IP. Токеныг 24 цагийн давхцалтайгаар шинэчилнэ.",
      foot: "Консол · хэрэглээ",
      x: "-4vw",
      y: "-21vh",
    },
  ];

  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        el.dataset.flight = "on";
        const cards = gsap.utils.toArray<HTMLElement>(".guide-card", el);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".guide-stage", pin: true, start: "top top", end: `+=${cards.length * 70}%`, scrub: 0.6 },
        });
        cards.forEach((card, i) => {
          const t = i * 0.55;
          const side = card.dataset.side === "l" ? 1 : -1;
          gsap.set(card, { z: -2600, opacity: 0, rotationY: side * 16, filter: "blur(10px)" });
          tl.to(card, { z: -1100, opacity: 1, filter: "blur(0px)", duration: 0.55 }, t)
            .to(card, { z: 380, rotationY: side * 6, duration: 1 }, t + 0.55)
            .to(card, { z: 900, opacity: 0, duration: 0.35 }, t + 1.55);
        });
        tl.to(".guide-title", { opacity: 0.12, scale: 0.94, duration: 0.6 }, cards.length * 0.55 + 0.9);
        return () => {
          delete el.dataset.flight;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="guide relative" aria-labelledby="guide-title">
      <div className="guide-stage px-6 py-20 sm:px-12 lg:px-16">
        <div className="guide-space">
          <div className="guide-title text-center">
            <div>
              <h2 id="guide-title" className="mx-auto max-w-[16ch] text-4xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-navy sm:text-5xl lg:text-[3.5rem]">
                API-тай хэрхэн холбогдох вэ
              </h2>
              <p className="mx-auto mt-5 max-w-md text-base leading-7 text-pretty text-ink-muted">
                Долоон алхам, нэг токен. Доош гүйлгээд алхам бүрийг үзээрэй <span className="whitespace-nowrap">(бүрэн заавар</span>{" "}
                <Link href="/docs" className="font-medium text-royal underline-offset-4 hover:underline">
                  Эхлэх заавар
                </Link>
                -т).
              </p>
            </div>
          </div>

          <ol className="guide-list mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CARDS.map((c) => {
              const side = c.x.startsWith("-") ? "l" : "r";
              return (
                <li
                  key={c.step}
                  className="guide-card min-w-0"
                  data-side={side}
                  style={{ "--x": c.x, "--y": c.y } as React.CSSProperties}
                >
                  <article
                    className={`relative rounded-2xl border p-6 shadow-raised ${
                      c.media ? "border-navy-deep bg-navy-deep text-white" : "border-line bg-white"
                    }`}
                  >
                    {/* dotted leader toward the stage centre */}
                    <span
                      className={`guide-leader absolute top-1/2 hidden w-14 border-t border-dotted border-ink-muted/50 ${side === "l" ? "left-full" : "right-full"}`}
                      aria-hidden
                    />
                    <div className="flex items-center gap-2">
                      <span className={`font-mono text-sm font-medium ${c.media ? "text-sky" : "text-royal"}`}>{c.step}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c.media ? "bg-white/10 text-on-dark-muted" : "bg-tint text-navy"}`}>{c.tag}</span>
                    </div>

                    {c.media && (
                      <div className="relative mt-4 overflow-hidden rounded-xl bg-black/30 ring-1 ring-white/10">
                        <pre className="overflow-hidden p-4 pb-16 font-mono text-xs leading-5 break-all whitespace-pre-wrap text-[#d6e4ff]">{c.media.code}</pre>
                        <Link
                          href={c.media.href}
                          aria-label={c.media.cta}
                          title={c.media.cta}
                          className="focus-ring absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-gold text-navy-deep shadow-raised transition-transform hover:scale-105"
                        >
                          <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor" aria-hidden>
                            <path d="M8 5.5v13l10-6.5-10-6.5Z" />
                          </svg>
                        </Link>
                      </div>
                    )}

                    <h3 className={`mt-4 text-lg leading-snug font-bold ${c.media ? "text-white" : "text-navy"}`}>{c.title}</h3>
                    <p className={`mt-2 text-sm leading-6 ${c.media ? "text-on-dark-muted" : "text-ink-muted"}`}>{c.body}</p>
                    {c.code && <code className="mt-3 block truncate rounded-lg bg-canvas px-3 py-2 font-mono text-xs text-navy">{c.code}</code>}

                    <p className={`mt-5 flex items-center gap-1.5 text-xs font-medium ${c.media ? "text-on-dark-muted" : "text-ink-muted"}`}>
                      {c.media ? <Icon name="arrow" className="size-3.5" /> : null}
                      {c.foot}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
