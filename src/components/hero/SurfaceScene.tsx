"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { PARULA_256, parulaAt } from "@/lib/parula";
import { sampleHeight, type Heightmap } from "@/lib/heightmap";
import { MAX_RIPPLES, fragmentShader, vertexShader } from "./shaders";
import { heroScroll } from "./scroll";

// Proportions follow the MathWorks logo: 40*membrane(1,25) on a 50-unit grid
// with DataAspectRatio [1 1 .9], so the peak stands ~0.89 of the width.
const AMP = 1.7; // world height of z = 1
const BOX_TOP = AMP * 1.1; // z-axis limit
const TICKS = [-1, -0.5, 0, 0.5, 1];
const Z_TICKS = [0, 0.5, 1];

export type Look = "logo" | "surf";

/** The interaction modes of MATLAB's axes toolbar. "none" is the default: hover for datatips, drag to rotate. */
export type Tool = "none" | "datatip" | "rotate" | "pan" | "zoomin" | "zoomout";

/** One-shot toolbar actions the figure can call into the scene. */
export type SceneApi = {
  restoreView: () => void;
  zoomBy: (factor: number) => void;
  exportPng: (filename: string) => void;
  clearDatatips: () => void;
};

const ZOOM_STEP = 0.72;
const MIN_DIST = 2.2;
const MAX_DIST = 22;
const MAX_PINS = 6;

export type SceneOptions = {
  heightmap: Heightmap;
  look: Look;
  tool: Tool;
  /** filled in by the scene so the toolbar can drive it */
  apiRef?: React.RefObject<SceneApi | null>;
  /** pointer activity over the plot */
  onInteract?: (kind: "hover" | "tap") => void;
  /** 1 = full mesh, 2 = every other sample */
  stride: number;
  reducedMotion: boolean;
  touch: boolean;
  onReady?: () => void;
};

/**
 * The logo's camera: CameraPosition - CameraTarget = [-171.5 -255.7 279.6] in data
 * units (x, y on a 25-per-unit grid, z = 40 per unit of membrane height), mapped to
 * three.js axes (x, z_matlab, -y_matlab).
 */
function logoCamera(distance: number) {
  return new THREE.Vector3(-171.5 / 25, (279.6 / 40) * AMP, 255.7 / 25).normalize().multiplyScalar(distance);
}

/** The logo's two lights, mapped the same way. */
const LAMP1_LOCAL = new THREE.Vector3((40 - 26) / 25, (20 / 40) * AMP, -(100 - 26) / 25);
const LAMP2_DIR = new THREE.Vector3(0.5 / 25, (0.4 / 40) * AMP, 1 / 25).normalize();

function makeHeightTexture(hm: Heightmap) {
  const data = new Uint16Array(hm.width * hm.height * 2);
  // flip rows: texture v = 0 is the bottom, our row 0 is the top (far edge)
  for (let y = 0; y < hm.height; y++) {
    for (let x = 0; x < hm.width; x++) {
      const src = y * hm.width + x;
      const dst = (hm.height - 1 - y) * hm.width + x;
      data[dst * 2] = THREE.DataUtils.toHalfFloat(hm.z[src]);
      data[dst * 2 + 1] = THREE.DataUtils.toHalfFloat(hm.mask[src]);
    }
  }
  const tex = new THREE.DataTexture(data, hm.width, hm.height, THREE.RGFormat, THREE.HalfFloatType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeParulaTexture() {
  const data = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) {
    data[i * 4] = Math.round(PARULA_256[i * 3] * 255);
    data[i * 4 + 1] = Math.round(PARULA_256[i * 3 + 1] * 255);
    data[i * 4 + 2] = Math.round(PARULA_256[i * 3 + 2] * 255);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, 256, 1, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

type Tip = { x: number; y: number; z: number; pos: THREE.Vector3; row: number; col: number } | null;

type LookRef = { current: number };

function Surface({
  heightmap,
  stride,
  reducedMotion,
  look,
  tool,
  lookRef,
  onTip,
  onInteract,
  onPin,
  onZoomAt,
}: SceneOptions & {
  onTip: (t: Tip) => void;
  /** a click with a datatip under it (null: a click on empty space) */
  onPin: (t: Tip) => void;
  lookRef: LookRef;
  /** zoom about a world-space point (null: about the view centre) */
  onZoomAt: (p: THREE.Vector3 | null) => void;
}) {
  const segments = Math.max(16, Math.floor((heightmap.width - 1) / stride));
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(2, 2, segments, segments);
    g.rotateX(-Math.PI / 2); // lie in xz, uv.v = 1 at z = -1 (far edge = image top)
    return g;
  }, [segments]);

  const material = useMemo(() => {
    const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0));
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      uniforms: {
        uHeight: { value: makeHeightTexture(heightmap) },
        uTexel: { value: new THREE.Vector2(2 / (heightmap.width - 1), 2 / (heightmap.height - 1)) },
        uParula: { value: makeParulaTexture() },
        uTime: { value: 0 },
        uAmp: { value: AMP },
        uMotion: { value: reducedMotion ? 0 : 1 },
        uRipples: { value: ripples },
        uZMin: { value: 0 },
        uZMax: { value: AMP },
        uLines: { value: 40 },
        uLook: { value: 0 },
        uContour: { value: 0 },
        uBg: { value: new THREE.Color("#0d0f12") },
        uLamp1: { value: new THREE.Vector3() },
        uLamp2Dir: { value: LAMP2_DIR.clone() },
      },
    });
  }, [heightmap, reducedMotion]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      material.uniforms.uHeight.value.dispose();
      material.uniforms.uParula.value.dispose();
      material.dispose();
    },
    [material],
  );

  const clock = useRef(0);
  const rippleIndex = useRef(0);
  const lastEmit = useRef({ x: 99, z: 99, t: -1 });
  const meshRef = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const groupRef = useRef<THREE.Group>(null);
  const invalidate = useThree((st) => st.invalidate);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    if (!reducedMotion) clock.current += step;
    const target = look === "surf" ? 1 : 0;
    const k = reducedMotion ? 1 : 1 - Math.exp(-step * 3.2);
    lookRef.current += (target - lookRef.current) * k;
    if (Math.abs(target - lookRef.current) < 0.002) lookRef.current = target;
    else invalidate();
    const mesh = meshRef.current;
    const group = groupRef.current;
    if (!mesh || !group) return;
    const u = mesh.material.uniforms;
    u.uTime.value = clock.current;
    u.uLook.value = lookRef.current;
    const sp = heroScroll.p;
    u.uContour.value = Math.min(1, Math.max(0, (sp - 0.35) / 0.5));
    (u.uLamp1.value as THREE.Vector3).copy(LAMP1_LOCAL).applyMatrix4(group.matrixWorld);
  });

  const local = useMemo(() => new THREE.Ray(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);
  const bounds = useMemo(
    () => new THREE.Box3(new THREE.Vector3(-1, -0.05, -1), new THREE.Vector3(1, BOX_TOP + 0.3, 1)),
    [],
  );

  // Find where the pointer ray first meets the height field, from any angle.
  function hit(e: ThreeEvent<PointerEvent>) {
    if (!groupRef.current) return null;
    inv.copy(groupRef.current.matrixWorld).invert();
    local.copy(e.ray).applyMatrix4(inv);
    const entry = new THREE.Vector3();
    let t0 = 0;
    if (!bounds.containsPoint(local.origin)) {
      if (!local.intersectBox(bounds, entry)) return null;
      t0 = local.origin.distanceTo(entry);
    }
    const p = new THREE.Vector3();
    const below = (t: number) => {
      local.at(t, p);
      const h = sampleHeight(heightmap, (p.x + 1) / 2, (p.z + 1) / 2);
      return h >= 0 && p.y <= h * AMP ? h : -1;
    };
    const STEP = 0.006;
    for (let t = t0; t < t0 + 4; t += STEP) {
      local.at(t, p);
      if (!bounds.containsPoint(p) && t > t0 + STEP) break;
      if (below(t) >= 0) {
        // refine between the last miss and this hit
        let lo = t - STEP;
        let hi = t;
        for (let i = 0; i < 10; i++) {
          const mid = (lo + hi) / 2;
          if (below(mid) >= 0) hi = mid;
          else lo = mid;
        }
        const h = below(hi);
        local.at(hi, p);
        return { p: p.clone(), h: Math.max(h, 0) };
      }
    }
    return null;
  }

  function onMove(e: ThreeEvent<PointerEvent>, kind: "hover" | "tap") {
    const r = hit(e);
    if (r || tool !== "none") onInteract?.(kind);
    if (tool === "zoomin" || tool === "zoomout") {
      onTip(null);
      if (kind === "tap") onZoomAt(r ? groupRef.current!.localToWorld(r.p.clone()) : null);
      return;
    }
    if (tool === "rotate" || tool === "pan") {
      onTip(null);
      return;
    }
    if (!r) {
      onTip(null);
      if (kind === "tap") onPin(null);
      return;
    }
    // snap to the nearest mesh vertex, like MATLAB's data cursor
    const n = segments;
    const col = Math.round(((r.p.x + 1) / 2) * n);
    const row = Math.round(((r.p.z + 1) / 2) * n);
    const sx = (col / n) * 2 - 1;
    const sz = (row / n) * 2 - 1;
    const sh = sampleHeight(heightmap, (sx + 1) / 2, (sz + 1) / 2);
    const tip =
      sh >= 0
        ? { x: sx, y: -sz, z: sh, pos: new THREE.Vector3(sx, sh * AMP, sz), row: row + 1, col: col + 1 }
        : { x: r.p.x, y: -r.p.z, z: r.h, pos: new THREE.Vector3(r.p.x, r.h * AMP, r.p.z), row: row + 1, col: col + 1 };
    onTip(tip);
    if (kind === "tap") onPin(tip);
    if (reducedMotion) return;
    const now = clock.current;
    const last = lastEmit.current;
    const moved = Math.hypot(r.p.x - last.x, r.p.z - last.z);
    if (moved > 0.18 || now - last.t > 0.6 || kind === "tap") {
      const mat = meshRef.current?.material;
      if (!mat) return;
      const slot = mat.uniforms.uRipples.value[rippleIndex.current % MAX_RIPPLES] as THREE.Vector4;
      slot.set(r.p.x, r.p.z, now, Math.min(1, 0.45 + moved * 1.5));
      rippleIndex.current++;
      lastEmit.current = { x: r.p.x, z: r.p.z, t: now };
    }
  }

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} geometry={geometry} material={material} frustumCulled={false} />
      {/* invisible hit volume for pointer events */}
      <mesh
        position={[0, (BOX_TOP + 0.25) / 2, 0]}
        onPointerMove={(e) => onMove(e, "hover")}
        onPointerDown={(e) => onMove(e, "tap")}
        onPointerLeave={() => onTip(null)}
      >
        <boxGeometry args={[2.02, BOX_TOP + 0.3, 2.02]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
}

function gridGeometry(axis: "x" | "z" | "y", at: number) {
  const pts: number[] = [];
  const push = (a: number[], b: number[]) => pts.push(...a, ...b);
  if (axis === "y") {
    // floor
    for (const t of TICKS) {
      push([t, at, -1], [t, at, 1]);
      push([-1, at, t], [1, at, t]);
    }
  } else if (axis === "x") {
    for (const t of TICKS) push([at, 0, t], [at, BOX_TOP, t]);
    for (const z of Z_TICKS) push([at, z * AMP, -1], [at, z * AMP, 1]);
  } else {
    for (const t of TICKS) push([t, 0, at], [t, BOX_TOP, at]);
    for (const z of Z_TICKS) push([-1, z * AMP, at], [1, z * AMP, at]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function edgeGeometry(axis: "x" | "z", at: number) {
  // the three outer edges of a wall
  const pts =
    axis === "x"
      ? [at, 0, -1, at, 0, 1, at, 0, -1, at, BOX_TOP, -1, at, 0, 1, at, BOX_TOP, 1]
      : [-1, 0, at, 1, 0, at, -1, 0, at, -1, BOX_TOP, at, 1, 0, at, 1, BOX_TOP, at];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function fmt(n: number) {
  return n === 0 ? "0" : n.toString().replace(/^(-?)0\./, "$1.");
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`pointer-events-none select-none whitespace-nowrap font-mono text-[10px] leading-none text-[var(--axis-text)] transition-opacity duration-700 group-data-[look=logo]/fig:opacity-0 sm:text-[11px] ${className}`}>
      {children}
    </div>
  );
}

/** Axes box that keeps its walls behind the data, like MATLAB does as you rotate. */
function Axes({ lookRef }: { lookRef: LookRef }) {
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const gridMat = useMemo(() => Object.assign(new THREE.LineBasicMaterial({ color: "#2a2f38", transparent: true, opacity: 0 }), { userData: { base: 0.9 } }), []);
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: "#5b6370", transparent: true, opacity: 0 }), []);

  const walls = useMemo(
    () => ({
      xNeg: gridGeometry("x", -1),
      xPos: gridGeometry("x", 1),
      zNeg: gridGeometry("z", -1),
      zPos: gridGeometry("z", 1),
      floor: gridGeometry("y", 0),
      exNeg: edgeGeometry("x", -1),
      exPos: edgeGeometry("x", 1),
      ezNeg: edgeGeometry("z", -1),
      ezPos: edgeGeometry("z", 1),
    }),
    [],
  );
  type WallKey = "xNeg" | "xPos" | "zNeg" | "zPos" | "exNeg" | "exPos" | "ezNeg" | "ezPos";
  const wallGroup = useRef<THREE.Group>(null);
  const xLabels = useRef<THREE.Group>(null);
  const yLabels = useRef<THREE.Group>(null);
  const zLabels = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const v = lookRef.current;
    if (root.current) root.current.visible = v > 0.01;
    root.current?.traverse((o) => {
      if (o instanceof THREE.LineSegments) {
        const m = o.material as THREE.LineBasicMaterial;
        m.opacity = (m.userData.base ?? 1) * v;
      }
    });
    const xs = Math.sign(camera.position.x) || 1;
    const zs = Math.sign(camera.position.z) || 1;
    const show = (k: WallKey, v: boolean) => {
      const o = wallGroup.current?.getObjectByName(k);
      if (o) o.visible = v;
    };
    // far walls visible
    show("xNeg", xs > 0);
    show("xPos", xs < 0);
    show("zNeg", zs > 0);
    show("zPos", zs < 0);
    show("exNeg", xs > 0);
    show("exPos", xs < 0);
    show("ezNeg", zs > 0);
    show("ezPos", zs < 0);
    // tick labels on the near edges
    xLabels.current!.position.set(0, 0, zs * 1.16);
    yLabels.current!.position.set(xs * 1.16, 0, 0);
    // vertical axis on whichever side corner sits further left on screen
    const a = tmp.set(xs, 0, -zs).project(camera).x;
    const b = tmp.set(-xs, 0, zs).project(camera).x;
    const [cx, cz] = a < b ? [xs, -zs] : [-xs, zs];
    zLabels.current!.position.set(cx * 1.1, 0, cz * 1.1);
  });


  return (
    <group ref={root}>
    <group ref={wallGroup}>
      <lineSegments geometry={walls.floor} material={gridMat} />
      <lineSegments name="xNeg" geometry={walls.xNeg} material={gridMat} />
      <lineSegments name="xPos" geometry={walls.xPos} material={gridMat} />
      <lineSegments name="zNeg" geometry={walls.zNeg} material={gridMat} />
      <lineSegments name="zPos" geometry={walls.zPos} material={gridMat} />
      <lineSegments name="exNeg" geometry={walls.exNeg} material={edgeMat} />
      <lineSegments name="exPos" geometry={walls.exPos} material={edgeMat} />
      <lineSegments name="ezNeg" geometry={walls.ezNeg} material={edgeMat} />
      <lineSegments name="ezPos" geometry={walls.ezPos} material={edgeMat} />

      <group ref={xLabels}>
        {TICKS.map((t) => (
          <Html key={t} position={[t, 0, 0]} center zIndexRange={[1, 0]}>
            <Label>{fmt(t)}</Label>
          </Html>
        ))}
        <Html position={[0, -0.16, 0.12]} center zIndexRange={[1, 0]}>
          <Label className="italic">x</Label>
        </Html>
      </group>
      <group ref={yLabels}>
        {TICKS.map((t) => (
          <Html key={t} position={[0, 0, t]} center zIndexRange={[1, 0]}>
            <Label>{fmt(-t)}</Label>
          </Html>
        ))}
        <Html position={[0.12, -0.16, 0]} center zIndexRange={[1, 0]}>
          <Label className="italic">y</Label>
        </Html>
      </group>
      <group ref={zLabels}>
        {Z_TICKS.map((t) => (
          <Html key={t} position={[0, t * AMP, 0]} center zIndexRange={[1, 0]}>
            <Label className="-translate-x-4">{fmt(t)}</Label>
          </Html>
        ))}
        <Html position={[0, AMP * 0.75, 0]} center zIndexRange={[1, 0]}>
          <Label className="-translate-x-4 italic">z</Label>
        </Html>
      </group>
    </group>
    </group>
  );
}

function Float({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = enabled ? clock.elapsedTime : 0;
    ref.current.position.y = -BOX_TOP / 2 + Math.sin(t * 0.5) * 0.035;
    ref.current.rotation.z = Math.sin(t * 0.31) * 0.012;
    ref.current.rotation.x = Math.cos(t * 0.27) * 0.01;
  });
  return <group ref={ref}>{children}</group>;
}

/** A MATLAB-style datatip: white box, dark text, a square marker on the vertex, and the colour it maps to. */
function Datatip({ tip, pinned = false }: { tip: Tip; pinned?: boolean }) {
  if (!tip) return null;
  const [r, g, b] = parulaAt(tip.z);
  const rgb = `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
  return (
    <Html position={tip.pos} zIndexRange={pinned ? [6, 3] : [5, 2]} style={{ pointerEvents: "none" }}>
      <div className="relative -translate-y-full translate-x-2.5 whitespace-nowrap pb-2.5">
        <div className="rounded-[2px] border border-[#3c3c3c] bg-white/95 px-2 py-1.5 font-mono text-[11px] leading-[1.5] text-[#1a1a1a] shadow-[0_6px_20px_rgba(0,0,0,.45)]">
          <div>X <b className="font-semibold">{tip.x.toFixed(4)}</b></div>
          <div>Y <b className="font-semibold">{tip.y.toFixed(4)}</b></div>
          <div>Z <b className="font-semibold">{tip.z.toFixed(4)}</b></div>
          <div className="mt-0.5 flex items-center gap-1.5 border-t border-black/10 pt-0.5">
            Index <b className="font-semibold">[{tip.row} {tip.col}]</b>
            <span className="ml-auto inline-block h-2.5 w-2.5 border border-black/40" style={{ background: rgb }} />
          </div>
        </div>
        {/* the leader from box to marker */}
        <span className="absolute bottom-0 left-[-10px] h-[11px] w-px origin-bottom rotate-[-42deg] bg-white/80" />
      </div>
      <div className={`absolute -left-[4px] -top-[4px] h-[8px] w-[8px] border border-black ${pinned ? "bg-[#f9fb0e]" : "bg-white"}`} />
    </Html>
  );
}

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      requestAnimationFrame(() => onReady?.());
    }
  });
  return null;
}

/**
 * Scroll scrub: as the hero leaves, ease the camera from wherever the user left it
 * to MATLAB's view(2) (straight down, x to the right, y up). Orbit is paused meanwhile.
 */
function ScrollCamera() {
  const base = useRef<THREE.Spherical | null>(null);
  const sph = useMemo(() => new THREE.Spherical(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, controls }) => {
    const p = heroScroll.p;
    const ctl = controls as unknown as { enabled: boolean; target: THREE.Vector3 } | null;
    const target = ctl?.target ?? v.set(0, 0, 0);
    if (p <= 0.0005) {
      if (base.current && ctl) ctl.enabled = true;
      base.current = null;
      return;
    }
    if (!base.current) base.current = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
    if (ctl) ctl.enabled = false;
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease-in-out
    const b = base.current;
    let dTheta = -b.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    sph.set(b.radius, b.phi + (0.0005 - b.phi) * e, b.theta + dTheta * e);
    camera.position.setFromSpherical(sph).add(target);
    camera.lookAt(target);
  });
  return null;
}

/** Keep the whole box in frame at any aspect ratio, preserving the view direction. */
function FitCamera({ fitDistRef }: { fitDistRef: { current: number } }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const narrow = size.width < 520;
    const d = narrow ? Math.max(7.6, 8.8 / aspect) : Math.max(7, 7.6 / aspect);
    fitDistRef.current = d;
    camera.position.setLength(d);
    // nudge the frame right so the vertical axis labels on the left have room
    const cam = camera as THREE.PerspectiveCamera;
    // ...and lift it a little: the empty top of the axes box otherwise pushes the surface low
    cam.setViewOffset(size.width, size.height, -size.width * 0.045, narrow ? 0 : size.height * 0.06, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [camera, fitDistRef, size.width, size.height]);
  return null;
}

function Controls({ touch, reducedMotion, tool }: { touch: boolean; reducedMotion: boolean; tool: Tool }) {
  const ref = useRef<OrbitControlsImpl>(null);
  const zooming = tool === "zoomin" || tool === "zoomout";
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      // the wheel only zooms while a zoom tool is on, so the page still scrolls normally
      enableZoom={zooming}
      zoomToCursor
      zoomSpeed={0.8}
      minDistance={MIN_DIST}
      maxDistance={MAX_DIST}
      enablePan={tool === "pan"}
      screenSpacePanning
      enableRotate={tool === "rotate" || (tool === "none" && !touch)}
      mouseButtons={{ LEFT: tool === "pan" ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
      touches={{ ONE: tool === "pan" ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      autoRotate={touch && !reducedMotion && tool === "none"}
      autoRotateSpeed={0.35}
      minPolarAngle={0.05}
      maxPolarAngle={1.42}
    />
  );
}

type CamMove = { pos0: THREE.Vector3; tgt0: THREE.Vector3; pos1: THREE.Vector3; tgt1: THREE.Vector3; t: number };

/**
 * Animated camera moves for the toolbar (zoom about a point, restore view) and
 * the PNG export. Exposes them to the figure through `apiRef`.
 */
function CameraTools({
  apiRef,
  fitDistRef,
  onClearDatatips,
  zoomRef,
}: {
  apiRef?: React.RefObject<SceneApi | null>;
  fitDistRef: { current: number };
  onClearDatatips: () => void;
  zoomRef: { current: (p: THREE.Vector3 | null, f: number) => void };
}) {
  const { camera, gl, scene, controls, invalidate } = useThree();
  const move = useRef<CamMove | null>(null);

  useEffect(() => {
    const ctl = () => controls as unknown as OrbitControlsImpl | null;
    const start = (pos1: THREE.Vector3, tgt1: THREE.Vector3) => {
      const tgt0 = ctl()?.target.clone() ?? new THREE.Vector3();
      // keep the camera within the zoom limits
      const off = pos1.clone().sub(tgt1);
      off.setLength(Math.min(MAX_DIST, Math.max(MIN_DIST, off.length())));
      move.current = { pos0: camera.position.clone(), tgt0, pos1: tgt1.clone().add(off), tgt1, t: 0 };
      invalidate();
    };
    const zoomAt = (p: THREE.Vector3 | null, f: number) => {
      const tgt = ctl()?.target ?? new THREE.Vector3();
      const anchor = p ?? tgt.clone();
      // scale camera and target about the anchor, so the clicked point stays put on screen
      start(anchor.clone().add(camera.position.clone().sub(anchor).multiplyScalar(f)), anchor.clone().add(tgt.clone().sub(anchor).multiplyScalar(f)));
    };
    zoomRef.current = zoomAt;
    if (!apiRef) return;
    apiRef.current = {
      zoomBy: (f) => zoomAt(null, f),
      restoreView: () => start(logoCamera(fitDistRef.current), new THREE.Vector3()),
      clearDatatips: onClearDatatips,
      exportPng: (filename) => {
        // render now and read the buffer in the same task, so no preserveDrawingBuffer is needed
        gl.render(scene, camera);
        const src = gl.domElement;
        const out = document.createElement("canvas");
        out.width = src.width;
        out.height = src.height;
        const c = out.getContext("2d")!;
        c.fillStyle = "#0d0f12";
        c.fillRect(0, 0, out.width, out.height);
        c.drawImage(src, 0, 0);
        const a = document.createElement("a");
        a.href = out.toDataURL("image/png");
        a.download = filename;
        a.click();
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera, controls, fitDistRef, gl, invalidate, onClearDatatips, scene, zoomRef]);

  useFrame((_, dt) => {
    const m = move.current;
    if (!m) return;
    m.t = Math.min(1, m.t + dt / 0.45);
    const e = 1 - Math.pow(1 - m.t, 3);
    camera.position.lerpVectors(m.pos0, m.pos1, e);
    const ctl = controls as unknown as OrbitControlsImpl | null;
    if (ctl) {
      ctl.target.lerpVectors(m.tgt0, m.tgt1, e);
      ctl.update();
    } else camera.lookAt(m.tgt1);
    if (m.t >= 1) move.current = null;
    invalidate();
  });
  return null;
}

export default function SurfaceScene(props: SceneOptions) {
  const [tip, setTip] = useState<Tip>(null);
  const [pins, setPins] = useState<NonNullable<Tip>[]>([]);
  const lookRef = useRef(0);
  const fitDistRef = useRef(7.4);
  const zoomRef = useRef<(p: THREE.Vector3 | null, f: number) => void>(() => {});
  const cam = useMemo(() => logoCamera(7.4), []);
  const { tool } = props;

  // leaving a tool hides its preview tip
  const [shownTool, setShownTool] = useState(tool);
  if (shownTool !== tool) {
    setShownTool(tool);
    setTip(null);
  }

  const onPin = (t: Tip) => {
    if (!t) {
      // a click on empty space clears the datatips, as in MATLAB
      setPins([]);
      return;
    }
    // the default mode keeps one pinned tip; the datatip tool collects several
    setPins((ps) => (tool === "datatip" ? [...ps, t].slice(-MAX_PINS) : [t]));
  };
  const clearDatatips = useMemo(() => () => setPins([]), []);
  const zoomAt = (p: THREE.Vector3 | null) => zoomRef.current(p, tool === "zoomout" ? 1 / ZOOM_STEP : ZOOM_STEP);

  const grabbing = tool === "rotate" || tool === "pan";
  return (
    <Canvas
      dpr={[1, props.stride > 1 ? 1.5 : 2]}
      camera={{ position: cam.toArray(), fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{
        // while a drag tool is on, a finger drags the plot instead of scrolling the page
        touchAction: grabbing ? "none" : "pan-y",
        cursor: { none: "default", datatip: "crosshair", rotate: "grab", pan: "move", zoomin: "zoom-in", zoomout: "zoom-out" }[tool],
      }}
      frameloop={props.reducedMotion ? "demand" : "always"}
      onPointerMissed={() => {
        if (tool === "datatip") setPins([]);
        if (tool === "zoomin" || tool === "zoomout") zoomAt(null);
      }}
    >
      <Float enabled={!props.reducedMotion}>
        <Surface {...props} lookRef={lookRef} onTip={setTip} onPin={onPin} onZoomAt={zoomAt} />
        <Axes lookRef={lookRef} />
        <Datatip tip={tip} />
        {pins.map((p, i) => p !== tip && <Datatip key={`${p.row}-${p.col}-${i}`} tip={p} pinned />)}
      </Float>
      <FitCamera fitDistRef={fitDistRef} />
      <CameraTools apiRef={props.apiRef} fitDistRef={fitDistRef} onClearDatatips={clearDatatips} zoomRef={zoomRef} />
      <ScrollCamera />
      <Controls touch={props.touch} reducedMotion={props.reducedMotion} tool={tool} />
      <FirstFrame onReady={props.onReady} />
    </Canvas>
  );
}
