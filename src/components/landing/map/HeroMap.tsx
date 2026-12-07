"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { APIS, examplePath, type Method } from "@/lib/catalog";
import { AIMAGS, LINKED } from "@/lib/geo";
import type { MapEvent } from "./MapScene";
import { MongoliaFlat } from "./MongoliaFlat";

// three.js only loads for the 3D view, never on phones or with reduced motion
const MapScene = dynamic(() => import("./MapScene"), { ssr: false });

const QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const m = matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
let gl: boolean | undefined;
const hasWebGL = () => (gl ??= !!document.createElement("canvas").getContext("webgl2"));
const use3D = () => useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches && hasWebGL(), () => false);

type Card = MapEvent & { method: Method; path: string; status: 200 | 205; ms: number };

const EASE = [0.16, 1, 0.3, 1] as const;

function makeCard(id: number): Card {
  const api = APIS[Math.floor(Math.random() * APIS.length)];
  const aimag = LINKED[Math.floor(Math.random() * LINKED.length)];
  const ok = Math.random() > 0.15;
  return {
    id,
    aimag,
    ok,
    method: api.method,
    path: examplePath(api),
    status: ok ? 200 : 205,
    ms: Math.round(api.p95ms * (0.35 + Math.random() * 0.55)),
  };
}

/**
 * Hero visual: Mongolia in 3D with request arcs into the Ulaanbaatar HUB,
 * and a stack of request cards (real catalog endpoints, sample traffic).
 * Each new card fires its packet from that aimag on the map.
 */
export function HeroMap() {
  const three = use3D();
  const [ready, setReady] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const n = useRef(0);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const tick = () => setCards((c) => [...c, makeCard(++n.current)].slice(-3));
    const first = setTimeout(tick, 700);
    const every = setInterval(tick, 2200);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [visible]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={box} className="relative">
        <div className="relative aspect-[1.45] w-full">
          <MongoliaFlat className={`absolute inset-[6%_4%_10%] size-auto transition-opacity duration-700 ${three && ready ? "opacity-0" : "opacity-100"}`} />
          {three && (
            <div className={`absolute -inset-x-[8%] inset-y-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
              <MapScene events={cards} active={visible} onReady={() => setReady(true)} />
            </div>
          )}
        </div>

        {/* request cards */}
        <div className="pointer-events-none mt-4 w-full max-w-[330px] lg:absolute lg:right-0 lg:-bottom-6 lg:mt-0">
          <p className="mb-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-ink-muted ring-1 ring-line">Жишээ хүсэлтийн урсгал</p>
          <ol className="relative flex flex-col gap-2" aria-live="off">
            <AnimatePresence initial={false} mode="popLayout">
              {[...cards].reverse().map((c, i) => (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.96, filter: "blur(4px)" }}
                  animate={{ opacity: 1 - i * 0.28, y: 0, scale: 1 - i * 0.025, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 10, scale: 0.94 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="rounded-xl bg-white px-3.5 py-2.5 text-navy shadow-raised ring-1 ring-line"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-tint px-1.5 py-0.5 font-mono text-xs font-semibold text-royal">{c.method}</span>
                    <span className="min-w-0 truncate font-mono text-xs">{c.path}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
                    <span className="font-medium text-navy">{AIMAGS[c.aimag].name}</span>
                    <span aria-hidden>→ HUB</span>
                    <span className={`ml-auto rounded px-1.5 py-0.5 font-mono font-semibold ${c.ok ? "bg-ok/10 text-ok" : "bg-warn-fill/15 text-warn"}`}>{c.status}</span>
                    <span className="font-mono tabular-nums">{c.ms} ms</span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </MotionConfig>
  );
}
