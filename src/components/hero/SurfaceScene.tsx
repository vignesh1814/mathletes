"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { PARULA_256 } from "@/lib/parula";
import { sampleHeight, type Heightmap } from "@/lib/heightmap";
import { MAX_RIPPLES, fragmentShader, vertexShader } from "./shaders";

const AMP = 0.95; // data units of the tallest point
const BOX_TOP = 1.1; // z-axis limit
const TICKS = [-1, -0.5, 0, 0.5, 1];
const Z_TICKS = [0, 0.5, 1];

export type SceneOptions = {
  heightmap: Heightmap;
  /** 1 = full mesh, 2 = every other sample */
  stride: number;
  reducedMotion: boolean;
  touch: boolean;
  onReady?: () => void;
};

/** MATLAB's default view(3): az = -37.5, el = 30, mapped to three.js axes. */
function defaultCamera(distance: number) {
  const az = (-37.5 * Math.PI) / 180;
  const el = (30 * Math.PI) / 180;
  const xm = Math.sin(az) * Math.cos(el);
  const ym = -Math.cos(az) * Math.cos(el);
  const zm = Math.sin(el);
  return new THREE.Vector3(xm, zm, -ym).multiplyScalar(distance);
}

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

type Tip = { x: number; y: number; z: number; pos: THREE.Vector3 } | null;

function Surface({ heightmap, stride, reducedMotion, onTip }: SceneOptions & { onTip: (t: Tip) => void }) {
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
        uParula: { value: makeParulaTexture() },
        uTime: { value: 0 },
        uAmp: { value: AMP },
        uMotion: { value: reducedMotion ? 0 : 1 },
        uRipples: { value: ripples },
        uZMin: { value: 0 },
        uZMax: { value: AMP },
        uLines: { value: 40 },
        uLight: { value: new THREE.Vector3(-0.4, 1, 0.6) },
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

  useFrame((_, dt) => {
    if (!reducedMotion) clock.current += Math.min(dt, 0.05);
    if (meshRef.current) meshRef.current.material.uniforms.uTime.value = clock.current;
  });

  const local = useMemo(() => new THREE.Ray(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);
  const groupRef = useRef<THREE.Group>(null);

  // March the pointer ray through the height field to find the surface point.
  function hit(e: ThreeEvent<PointerEvent>) {
    if (!groupRef.current) return null;
    inv.copy(groupRef.current.matrixWorld).invert();
    local.copy(e.ray).applyMatrix4(inv);
    const p = new THREE.Vector3();
    const t0 = local.distanceToPoint(new THREE.Vector3()) - 3;
    for (let i = 0; i < 400; i++) {
      const t = Math.max(0, t0) + i * 0.015;
      local.at(t, p);
      if (Math.abs(p.x) > 1.001 || Math.abs(p.z) > 1.001) continue;
      const h = sampleHeight(heightmap, (p.x + 1) / 2, (p.z + 1) / 2);
      if (h >= 0 && p.y <= h * AMP) return { p, h };
    }
    return null;
  }

  function onMove(e: ThreeEvent<PointerEvent>) {
    const r = hit(e);
    if (!r) {
      onTip(null);
      return;
    }
    onTip({ x: r.p.x, y: -r.p.z, z: r.h * AMP, pos: new THREE.Vector3(r.p.x, r.h * AMP, r.p.z) });
    if (reducedMotion) return;
    const now = clock.current;
    const last = lastEmit.current;
    const moved = Math.hypot(r.p.x - last.x, r.p.z - last.z);
    if (moved > 0.18 || now - last.t > 0.6) {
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
      <mesh position={[0, BOX_TOP / 2, 0]} onPointerMove={onMove} onPointerLeave={() => onTip(null)} onPointerDown={onMove}>
        <boxGeometry args={[2, BOX_TOP, 2]} />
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
    for (const z of Z_TICKS) push([at, z, -1], [at, z, 1]);
  } else {
    for (const t of TICKS) push([t, 0, at], [t, BOX_TOP, at]);
    for (const z of Z_TICKS) push([-1, z, at], [1, z, at]);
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
    <div className={`pointer-events-none select-none whitespace-nowrap font-mono text-[10px] leading-none text-[var(--axis-text)] sm:text-[11px] ${className}`}>
      {children}
    </div>
  );
}

/** Axes box that keeps its walls behind the data, like MATLAB does as you rotate. */
function Axes() {
  const { camera } = useThree();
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

  const gridMat = useMemo(() => new THREE.LineBasicMaterial({ color: "#2a2f38", transparent: true, opacity: 0.9 }), []);
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: "#5b6370" }), []);

  return (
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
          <Html key={t} position={[0, t, 0]} center zIndexRange={[1, 0]}>
            <Label className="-translate-x-4">{fmt(t)}</Label>
          </Html>
        ))}
        <Html position={[0, BOX_TOP / 2 + 0.25, 0]} center zIndexRange={[1, 0]}>
          <Label className="-translate-x-4 italic">z</Label>
        </Html>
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

function Datatip({ tip }: { tip: Tip }) {
  if (!tip) return null;
  return (
    <Html position={tip.pos} zIndexRange={[5, 2]} style={{ pointerEvents: "none" }}>
      <div className="relative -translate-y-full translate-x-2 whitespace-nowrap pb-2">
        <div className="border border-[var(--line-strong)] bg-[var(--panel)]/95 px-2 py-1.5 font-mono text-[11px] leading-[1.45] text-[var(--fg)] shadow-[0_8px_24px_rgba(0,0,0,.5)]">
          <div><span className="text-[var(--muted)]">X</span> {tip.x.toFixed(3)}</div>
          <div><span className="text-[var(--muted)]">Y</span> {tip.y.toFixed(3)}</div>
          <div><span className="text-[var(--muted)]">Z</span> {tip.z.toFixed(3)}</div>
        </div>
      </div>
      <div className="absolute -left-[3px] -top-[3px] h-[6px] w-[6px] border border-black bg-[var(--fg)]" />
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

/** Keep the whole box in frame at any aspect ratio, preserving the view direction. */
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const narrow = size.width < 520;
    const d = narrow ? Math.max(6, 7.4 / aspect) : Math.max(5.3, 6.1 / aspect);
    camera.position.setLength(d);
    // nudge the frame right so the vertical axis labels on the left have room
    const cam = camera as THREE.PerspectiveCamera;
    cam.setViewOffset(size.width, size.height, -size.width * 0.045, 0, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Controls({ touch, reducedMotion }: { touch: boolean; reducedMotion: boolean }) {
  const ref = useRef<OrbitControlsImpl>(null);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableRotate={!touch}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      autoRotate={touch && !reducedMotion}
      autoRotateSpeed={0.35}
      minPolarAngle={0.35}
      maxPolarAngle={1.42}
    />
  );
}

export default function SurfaceScene(props: SceneOptions) {
  const [tip, setTip] = useState<Tip>(null);
  const cam = useMemo(() => defaultCamera(6.1), []);
  return (
    <Canvas
      dpr={[1, props.stride > 1 ? 1.5 : 2]}
      camera={{ position: cam.toArray(), fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      frameloop={props.reducedMotion ? "demand" : "always"}
    >
      <Float enabled={!props.reducedMotion}>
        <Surface {...props} onTip={setTip} />
        <Axes />
        <Datatip tip={tip} />
      </Float>
      <FitCamera />
      <Controls touch={props.touch} reducedMotion={props.reducedMotion} />
      <FirstFrame onReady={props.onReady} />
    </Canvas>
  );
}
