import { AIMAG_BORDERS } from "@/lib/aimag-borders";
import { AIMAGS, BOUNDS, HUB_PLACE, LINKED, OUTLINE_XY, project } from "@/lib/geo";

/**
 * Static drawing of the same map: shown on phones, with reduced motion,
 * without WebGL, and underneath the 3D scene while it loads.
 * Scene units are flipped to SVG (y down); a darker offset copy gives depth.
 */
const PAD = 0.6;
const W = BOUNDS.maxX - BOUNDS.minX + PAD * 2;
const H = BOUNDS.maxY - BOUNDS.minY + PAD * 2 + 0.25;
const sx = (x: number) => x - BOUNDS.minX + PAD;
const sy = (y: number) => BOUNDS.maxY - y + PAD;
const f = (n: number) => n.toFixed(3);

const outline = `M${OUTLINE_XY.map(([x, y]) => `${f(sx(x))} ${f(sy(y))}`).join("L")}Z`;
const [hx, hy] = project(HUB_PLACE.lon, HUB_PLACE.lat);
const borders = AIMAG_BORDERS.map(({ ring }) => `M${ring.map(([lon, lat]) => { const [x, y] = project(lon, lat); return `${f(sx(x))} ${f(sy(y))}`; }).join("L")}Z`).join("");

export function MongoliaFlat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${f(W)} ${f(H)}`} className={className} role="img" aria-label="Монгол Улсын 21 аймгаас Улаанбаатар дахь HUB руу өгөгдөл урсах зураглал">
      <path d={outline} transform="translate(0 0.18)" fill="#14347f" />
      <path d={outline} fill="#2456c9" />
      <path d={borders} fill="none" stroke="#e4efff" strokeOpacity="0.35" strokeWidth="0.014" strokeLinejoin="round" />
      <path d={outline} fill="none" stroke="#bfe6fb" strokeOpacity="0.75" strokeWidth="0.025" strokeLinejoin="round" />
      <g fill="none" stroke="#9fdcf7" strokeOpacity="0.3" strokeWidth="0.02">
        {LINKED.map((i) => {
          const [x, y] = project(AIMAGS[i].lon, AIMAGS[i].lat);
          const d = Math.hypot(x - hx, y - hy);
          const mx = (x + hx) / 2;
          const my = (y + hy) / 2 + 0.3 + d * 0.22;
          return <path key={i} d={`M${f(sx(x))} ${f(sy(y))}Q${f(sx(mx))} ${f(sy(my))} ${f(sx(hx))} ${f(sy(hy))}`} />;
        })}
      </g>
      {AIMAGS.map((a) => {
        const [x, y] = project(a.lon, a.lat);
        return <circle key={a.name} cx={f(sx(x))} cy={f(sy(y))} r="0.06" fill="#fff" />;
      })}
      <circle cx={f(sx(hx))} cy={f(sy(hy))} r="0.2" fill="none" stroke="#d9f3ff" strokeOpacity="0.5" strokeWidth="0.03" />
      <circle cx={f(sx(hx))} cy={f(sy(hy))} r="0.11" fill="#0b1a3d" stroke="#fff" strokeWidth="0.04" />
    </svg>
  );
}
