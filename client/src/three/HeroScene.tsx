import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DEFAULT_CONFIG, type MoodId } from "./presets";
import { Room, ROOM } from "./Room";
import type { Quality } from "./SceneCanvas";

/** Camera path through the room. Each key is a chapter of the scroll story. */
const KEYS: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [9.6, 6.6, 13.2], target: [0, 1.0, -0.9] }, // 0 intro, wide
  { pos: [4.6, 2.9, 5.4], target: [1.5, 1.6, -3.4] }, // 1 light, the arched window
  { pos: [0.9, 1.85, 1.9], target: [-1.2, 0.85, -2.85] }, // 2 texture, the sofa
  { pos: [1.2, 11.2, 6.2], target: [0.1, 0, -0.9] }, // 3 proportion, plan view
  { pos: [-1.4, 4.4, 12.8], target: [0, 1.3, -1.1] }, // 4 stillness, frontal
];

interface HeroSceneProps {
  progress: MotionValue<number>;
  mood: MoodId;
  quality: Quality;
  reducedMotion: boolean;
  onLampPick: () => void;
  onReady: () => void;
}

function CameraRig({ progress, reducedMotion }: Pick<HeroSceneProps, "progress" | "reducedMotion">) {
  const { camera, size, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const curves = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k.pos)), false, "centripetal"),
      target: new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k.target)), false, "centripetal"),
    }),
    []
  );
  const state = useRef({
    pos: new THREE.Vector3(...KEYS[0].pos),
    target: new THREE.Vector3(...KEYS[0].target),
    px: 0,
    py: 0,
    ready: false,
  });
  const tmp = useMemo(
    () => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }),
    []
  );

  // Adapt lens and framing to the viewport so the whole story works on phones.
  useEffect(() => {
    const aspect = size.width / size.height;
    const baseFov = 30;
    cam.fov = aspect < 1.5 ? baseFov * Math.min(1.75, Math.pow(1.5 / aspect, 0.55)) : baseFov;
    cam.aspect = aspect;
    if (aspect >= 1.25) {
      cam.setViewOffset(size.width, size.height, -size.width * 0.09, 0, size.width, size.height);
    } else {
      cam.setViewOffset(size.width, size.height, 0, size.height * 0.1, size.width, size.height);
    }
    cam.updateProjectionMatrix();
    return () => cam.clearViewOffset();
  }, [cam, size.width, size.height]);

  useFrame((_, delta) => {
    const s = state.current;
    const aspect = size.width / size.height;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    curves.pos.getPoint(p, tmp.p);
    curves.target.getPoint(p, tmp.t);

    // Pull back on narrow screens so every chapter still frames its subject.
    const distScale = aspect < 1.5 ? Math.min(1.55, Math.pow(1.5 / aspect, 0.4)) : 1;
    tmp.p.sub(tmp.t).multiplyScalar(distScale).add(tmp.t);

    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 5);
    s.pos.lerp(tmp.p, k);
    s.target.lerp(tmp.t, k);
    s.px += (pointer.x - s.px) * (reducedMotion ? 0 : 0.06);
    s.py += (pointer.y - s.py) * (reducedMotion ? 0 : 0.06);

    cam.position.copy(s.pos);
    cam.lookAt(s.target);
    // pointer parallax in camera space
    tmp.right.setFromMatrixColumn(cam.matrixWorld, 0);
    tmp.up.setFromMatrixColumn(cam.matrixWorld, 1);
    cam.position.addScaledVector(tmp.right, s.px * 0.55).addScaledVector(tmp.up, s.py * 0.3);
    cam.lookAt(s.target);
  });
  return null;
}

function Annotation({
  position,
  code,
  text,
  range,
  progress,
}: {
  position: [number, number, number];
  code: string;
  text: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const el = useRef<HTMLDivElement>(null);
  useFrame(() => {
    if (!el.current) return;
    const p = progress.get();
    const [a, b] = range;
    const fade = 0.04;
    const v = Math.min(1, Math.max(0, Math.min((p - a) / fade, (b - p) / fade)));
    el.current.style.opacity = String(v);
    el.current.style.transform = `translateY(${(1 - v) * 8}px)`;
  });
  return (
    <Html position={position} zIndexRange={[18, 0]} style={{ pointerEvents: "none" }} center>
      <div
        ref={el}
        style={{ opacity: 0 }}
        className="flex items-stretch whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] text-[#1c1c1b] sm:text-[11px]">
        <span className="bg-[#ff5a1f] px-2 py-1 font-bold">{code}</span>
        <span className="border border-l-0 border-[#1c1c1b] bg-[#e7e4de]/95 px-2 py-1">{text}</span>
      </div>
    </Html>
  );
}

export function HeroScene({ progress, mood, quality, reducedMotion, onLampPick, onReady }: HeroSceneProps) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 4) onReady();
  });
  const hoveredRef = useRef<"lamp" | null>(null);

  return (
    <>
      <CameraRig progress={progress} reducedMotion={reducedMotion} />
      <Room
        wall={DEFAULT_CONFIG.wall}
        floor={DEFAULT_CONFIG.floor}
        fabric={DEFAULT_CONFIG.fabric}
        mood={mood}
        quality={quality}
        reducedMotion={reducedMotion}
        onHover={part => {
          const next = part === "lamp" ? "lamp" : null;
          if (hoveredRef.current !== next) {
            hoveredRef.current = next;
            document.documentElement.dataset.sceneHover = next ?? "";
          }
        }}
        onPick={part => {
          if (part === "lamp") onLampPick();
        }}
      />
      <Annotation position={[1.4, 3.9, -3.9]} code="A" text="Arched aperture · 2.2 × 2.8 m" range={[0.14, 0.36]} progress={progress} />
      <Annotation
        position={[ROOM.sofa.x, 1.55, ROOM.sofa.z + 0.4]}
        code="B"
        text="Wool bouclé · 3.6 m"
        range={[0.4, 0.62]}
        progress={progress}
      />
      <Annotation position={[0.2, 0.1, 2.2]} code="C" text="Rug Ø 5.4 m · 1 : 1.6 plan" range={[0.64, 0.88]} progress={progress} />
    </>
  );
}
