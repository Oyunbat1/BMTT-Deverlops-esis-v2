"use client";

import { ContactShadows, Line } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { AIMAG_BORDERS } from "@/lib/aimag-borders";
import { AIMAGS, BOUNDS, HUB_PLACE, LINKED, OUTLINE_XY, project } from "@/lib/geo";

export type MapEvent = { id: number; aimag: number; ok: boolean };

const DEPTH = 0.32; // extrusion height of the country
const TOP = DEPTH + 0.012;
const HUB_H = 0.55;
const CX = (BOUNDS.minX + BOUNDS.maxX) / 2;
const CY = (BOUNDS.minY + BOUNDS.maxY) / 2;

const COLORS = {
  top: "#2456c9",
  side: "#14347f",
  rim: "#bfe6fb",
  border: "#e4efff",
  hub: "#0b1a3d",
  arc: "#9fdcf7",
  request: "#d9f3ff",
  response: "#f5a623",
};

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** The extruded country with a crisp rim along its border. */
function Country() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape(OUTLINE_XY.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 1 });
    g.computeVertexNormals();
    return g;
  }, []);
  const rim = useMemo(() => [...OUTLINE_XY, OUTLINE_XY[0]].map(([x, y]) => new THREE.Vector3(x, y, TOP + 0.02)), []);

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial attach="material-0" color={COLORS.top} roughness={0.75} metalness={0.05} />
        <meshStandardMaterial attach="material-1" color={COLORS.side} roughness={0.9} metalness={0} />
      </mesh>
      <Line points={rim} color={COLORS.rim} lineWidth={1.2} transparent opacity={0.75} />
      <Borders />
    </group>
  );
}

/** Aimag borders on the top face, drawn as one set of line segments. */
function Borders() {
  const points = useMemo(() => {
    const z = TOP + 0.022; // just above the bevelled cap
    const out: THREE.Vector3[] = [];
    for (const { ring } of AIMAG_BORDERS) {
      for (let i = 0; i < ring.length; i++) {
        const [ax, ay] = project(...ring[i]);
        const [bx, by] = project(...ring[(i + 1) % ring.length]);
        out.push(new THREE.Vector3(ax, ay, z), new THREE.Vector3(bx, by, z));
      }
    }
    return out;
  }, []);
  return <Line points={points} segments color={COLORS.border} lineWidth={0.8} transparent opacity={0.32} />;
}

function hubPosition() {
  const [x, y] = project(HUB_PLACE.lon, HUB_PLACE.lat);
  return new THREE.Vector3(x, y, TOP);
}

/** One curve per linked aimag: lifted in the middle, proportional to distance. */
function useCurves() {
  return useMemo(() => {
    const hub = hubPosition().add(new THREE.Vector3(0, 0, HUB_H));
    const curves = new Map<number, THREE.QuadraticBezierCurve3>();
    for (const i of LINKED) {
      const [x, y] = project(AIMAGS[i].lon, AIMAGS[i].lat);
      const a = new THREE.Vector3(x, y, TOP + 0.04);
      const mid = a.clone().lerp(hub, 0.5);
      mid.z += 0.35 + a.distanceTo(hub) * 0.32;
      curves.set(i, new THREE.QuadraticBezierCurve3(a, mid, hub));
    }
    return curves;
  }, []);
}

type Packet = { curve: number; t0: number; dur: number; back: boolean; bright: boolean };

type Labels = { hub: RefObject<HTMLDivElement | null>; tip: RefObject<HTMLDivElement | null> };

const _v = new THREE.Vector3();
/** Projects a 3D anchor to canvas pixels and moves a DOM label there. */
function place(el: HTMLDivElement | null, anchor: THREE.Object3D | null | undefined, camera: THREE.Camera, w: number, h: number) {
  if (!el) return;
  if (!anchor) {
    el.style.opacity = "0";
    return;
  }
  anchor.getWorldPosition(_v).project(camera);
  el.style.transform = `translate(${((_v.x + 1) / 2) * w}px, ${((1 - _v.y) / 2) * h}px) translate(-50%, -100%)`;
  el.style.opacity = "1";
}

function Network({ events, labels }: { events: MapEvent[]; labels: Labels }) {
  const curves = useCurves();
  const { camera, size } = useThree();
  const hubTop = useRef<THREE.Object3D>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const pool = useRef<(THREE.Mesh | null)[]>([]);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const packets = useRef<Packet[]>([]);
  const lit = useRef<Map<number, number>>(new Map());
  const ping = useRef(-10);
  const clock = useRef(0);
  const nextAmbient = useRef(0.6);
  const seen = useRef(0);

  // a request card was shown: send that aimag's packet to the HUB
  useEffect(() => {
    const e = events[events.length - 1];
    if (!e || e.id === seen.current || !curves.has(e.aimag)) return;
    seen.current = e.id;
    packets.current.push({ curve: e.aimag, t0: clock.current, dur: 1.15, back: false, bright: true });
    lit.current.set(e.aimag, clock.current);
  }, [events, curves]);

  useFrame((_, dt) => {
    const now = (clock.current += Math.min(dt, 0.05));

    // quieter background traffic between cards
    if (now > nextAmbient.current) {
      const c = LINKED[Math.floor(Math.random() * LINKED.length)];
      packets.current.push({ curve: c, t0: now, dur: 1.4 + Math.random() * 0.6, back: Math.random() < 0.4, bright: false });
      nextAmbient.current = now + 0.45 + Math.random() * 0.5;
    }

    const alive: Packet[] = [];
    for (const p of packets.current) {
      const t = (now - p.t0) / p.dur;
      if (t < 1) alive.push(p);
      else if (p.bright && !p.back) {
        // arrived: HUB answers
        ping.current = now;
        alive.push({ ...p, t0: now, back: true, dur: 1.0 });
      }
    }
    packets.current = alive.slice(-pool.current.length);

    pool.current.forEach((m, i) => {
      if (!m) return;
      const p = packets.current[i];
      if (!p) {
        m.visible = false;
        return;
      }
      const t = easeInOut(Math.min((now - p.t0) / p.dur, 1));
      m.position.copy(curves.get(p.curve)!.getPoint(p.back ? 1 - t : t));
      m.visible = true;
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.set(p.back && p.bright ? COLORS.response : COLORS.request);
      mat.opacity = p.bright ? 1 : 0.45;
      m.scale.setScalar(p.bright ? 1 : 0.7);
    });

    dots.current.forEach((m, i) => {
      if (!m) return;
      const age = now - (lit.current.get(i) ?? -10);
      const k = Math.max(0, 1 - age / 0.9);
      m.scale.setScalar((hovered === i ? 1.8 : 1) + k * 1.4);
    });

    place(labels.hub.current, hubTop.current, camera, size.width, size.height);
    place(labels.tip.current, hovered === null ? null : dots.current[hovered], camera, size.width, size.height);

    if (ring.current) {
      const age = now - ping.current;
      const k = Math.min(age / 0.8, 1);
      ring.current.scale.setScalar(1 + k * 1.6);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k);
    }
  });

  const hub = hubPosition();
  return (
    <group>
      {[...curves.entries()].map(([i, c]) => (
        <Line key={i} points={c.getPoints(40)} color={COLORS.arc} lineWidth={1} transparent opacity={hovered === i ? 0.75 : 0.22} />
      ))}

      {Array.from({ length: 28 }, (_, i) => (
        <mesh key={i} ref={(m) => void (pool.current[i] = m)} visible={false}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshBasicMaterial transparent color={COLORS.request} />
        </mesh>
      ))}

      {AIMAGS.map((a, i) => {
        const [x, y] = project(a.lon, a.lat);
        return (
          <group key={a.name} position={[x, y, TOP]}>
            <mesh ref={(m) => void (dots.current[i] = m)} position={[0, 0, 0.02]}>
              <cylinderGeometry args={[0.05, 0.05, 0.04, 20]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            {/* generous hit area for hover */}
            <mesh
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(i);
                if (labels.tip.current) labels.tip.current.dataset.label = `${a.name} · ${a.centre}`;
              }}
              onPointerOut={() => setHovered((h) => (h === i ? null : h))}
            >
              <sphereGeometry args={[0.22, 8, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* HUB: a pillar in Ulaanbaatar with a ring that answers each request */}
      <group position={hub}>
        <mesh position={[0, 0, HUB_H / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.13, HUB_H, 32]} />
          <meshStandardMaterial color={COLORS.hub} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0, HUB_H + 0.005]}>
          <circleGeometry args={[0.1, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh ref={ring} position={[0, 0, 0.03]}>
          <ringGeometry args={[0.16, 0.2, 48]} />
          <meshBasicMaterial color="#d9f3ff" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
        <object3D ref={hubTop} position={[0, 0, HUB_H + 0.08]} />
      </group>
    </group>
  );
}

/** Tilts the whole map toward the pointer, with a slow idle sway. */
function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, []);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime;
    const rx = -0.84 + pointer.current.y * 0.07;
    const rz = pointer.current.x * 0.09 + Math.sin(t * 0.18) * 0.025;
    g.current.rotation.x += (rx - g.current.rotation.x) * 0.05;
    g.current.rotation.z += (rz - g.current.rotation.z) * 0.05;
  });
  return (
    <group ref={g} rotation={[-0.84, 0, 0]}>
      <group position={[-CX, -CY, 0]}>{children}</group>
    </group>
  );
}

export default function MapScene({ events, active, onReady }: { events: MapEvent[]; active: boolean; onReady: () => void }) {
  const hub = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  return (
    <div className="relative size-full">
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0.45, -0.3, 11.4], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={onReady}
      aria-hidden
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[-6, 9, 11]} intensity={1.7} />
      <directionalLight position={[8, -4, 4]} intensity={0.35} color="#9fdcf7" />
      <Rig>
        <Country />
        <Network events={events} labels={{ hub, tip }} />
        <ContactShadows position={[CX, CY, -0.05]} rotation={[Math.PI / 2, 0, 0]} scale={13} blur={2.6} far={1.2} opacity={0.4} color="#0b1a3d" frames={1} />
      </Rig>
    </Canvas>
      {/* DOM labels, positioned every frame from their 3D anchors */}
      <div
        ref={hub}
        className="pointer-events-none absolute top-0 left-0 -mt-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-navy opacity-0 shadow-card ring-1 ring-line"
      >
        HUB · Улаанбаатар
      </div>
      <div
        ref={tip}
        className="pointer-events-none absolute top-0 left-0 -mt-3 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-navy opacity-0 shadow-card ring-1 ring-line after:content-[attr(data-label)]"
      />
    </div>
  );
}
