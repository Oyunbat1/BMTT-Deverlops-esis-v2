"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { DomainIcon } from "@/components/icons";
import type { Partner } from "@/lib/partners";

gsap.registerPlugin(useGSAP);

/**
 * Endless logo strip: greyscale tiles in dotted frames, slowing on hover.
 * The list is rendered twice and the track slides by half its width.
 */
export function PartnerMarquee({ partners }: { partners: Partner[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.to(".marquee-track", { xPercent: -50, duration: partners.length * 4.5, ease: "none", repeat: -1 });
        const el = root.current!;
        const slow = () => gsap.to(loop, { timeScale: 0.15, duration: 0.6, overwrite: true });
        const go = () => gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true });
        el.addEventListener("mouseenter", slow);
        el.addEventListener("mouseleave", go);
        el.addEventListener("focusin", slow);
        el.addEventListener("focusout", go);
        return () => {
          el.removeEventListener("mouseenter", slow);
          el.removeEventListener("mouseleave", go);
          el.removeEventListener("focusin", slow);
          el.removeEventListener("focusout", go);
        };
      });
    },
    { scope: root },
  );

  const tile = (p: Partner, i: number, copy: boolean) => (
    <li
      key={`${copy ? "b" : "a"}-${i}`}
      aria-hidden={copy || undefined}
      className="group mr-4 grid h-[116px] w-[200px] shrink-0 place-items-center border border-dotted border-[#c9d0dd] bg-white/60 px-5 transition-colors hover:bg-white"
    >
      {p.logo ? (
        <Image src={p.logo} alt={p.name} width={140} height={56} className="max-h-14 w-auto object-contain opacity-70 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" />
      ) : (
        <span className="flex items-center gap-2.5 text-[#6b7385] transition-colors group-hover:text-navy">
          <DomainIcon name={p.icon} className="size-7 shrink-0 stroke-[1.5]" />
          <span className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight">{p.name}</span>
            {p.sub && <span className="block text-xs font-medium tracking-wide uppercase opacity-80">{p.sub}</span>}
          </span>
        </span>
      )}
    </li>
  );

  return (
    <div ref={root} className="fade-x overflow-hidden motion-reduce:overflow-x-auto">
      <ul className="marquee-track flex w-max" aria-label="HUB-д холбогдсон системүүд">
        {partners.map((p, i) => tile(p, i, false))}
        {partners.map((p, i) => tile(p, i, true))}
      </ul>
    </div>
  );
}
