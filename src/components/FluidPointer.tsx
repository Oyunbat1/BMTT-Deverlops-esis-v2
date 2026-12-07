"use client";

import { useEffect } from "react";

/**
 * Drives the hover glow on every [data-fluid] button (after mercury.com's
 * "Open account"): one document listener writes the pointer position into
 * --mx/--my on the hovered button, eased so the glow trails like a liquid.
 * The look itself is pure CSS in globals.css, so it works with asChild links.
 */
export function FluidPointer() {
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches) return;
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el: HTMLElement | null = null;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;

    const paint = () => {
      if (!el) return;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
    };
    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      paint();
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const hit = (e.target as Element | null)?.closest?.<HTMLElement>("[data-fluid]") ?? null;
      if (!hit) {
        el = null;
        return;
      }
      const r = hit.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (hit !== el) {
        // entering: start the glow where the pointer came in
        el = hit;
        x = tx;
        y = ty;
        paint();
      }
      if (instant) {
        x = tx;
        y = ty;
        paint();
      } else if (!raf) raf = requestAnimationFrame(tick);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
