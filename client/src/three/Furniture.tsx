import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { FabricPreset } from "./presets";
import { artTexture, boucleTexture, rugTexture, travertineBlock } from "./textures";

/** Live, damped lamp level (0 = off, 1 = fully lit) shared by every lamp in the room. */
export type LampRef = MutableRefObject<number>;

const SIGNAL = "#ff5a1f";
const INK = "#1c1c1b";

function useDisposable<T extends THREE.Texture>(factory: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tex = useMemo(factory, deps);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/* ------------------------------------------------------------------ Sofa */

export function Sofa({
  fabric,
  hovered,
  position,
}: {
  fabric: FabricPreset;
  hovered: boolean;
  position: [number, number, number];
}) {
  const map = useDisposable(() => boucleTexture(5, 5), []);
  const accent = fabric.id === "signal" ? INK : SIGNAL;
  const mat = (
    <meshStandardMaterial
      color={fabric.color}
      map={map}
      bumpMap={map}
      bumpScale={0.9}
      roughness={1}
      emissive="#ffffff"
      emissiveIntensity={hovered ? 0.1 : 0}
    />
  );
  return (
    <group position={position} userData={{ part: "sofa" }}>
      {/* shadow gap / plinth */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.14, 1.05]} />
        <meshStandardMaterial color={INK} roughness={0.8} />
      </mesh>
      {/* base */}
      <RoundedBox args={[3.6, 0.3, 1.32]} radius={0.07} smoothness={4} position={[0, 0.28, 0]} castShadow receiveShadow>
        {mat}
      </RoundedBox>
      {/* back frame */}
      <RoundedBox args={[3.6, 0.78, 0.36]} radius={0.09} smoothness={4} position={[0, 0.7, -0.48]} castShadow receiveShadow>
        {mat}
      </RoundedBox>
      {/* arms */}
      {[-1.64, 1.64].map(x => (
        <RoundedBox key={x} args={[0.32, 0.62, 1.32]} radius={0.1} smoothness={4} position={[x, 0.51, 0]} castShadow receiveShadow>
          {mat}
        </RoundedBox>
      ))}
      {/* seat cushions */}
      {[-0.99, 0, 0.99].map(x => (
        <RoundedBox key={x} args={[0.97, 0.24, 1.0]} radius={0.1} smoothness={4} position={[x, 0.55, 0.12]} castShadow receiveShadow>
          {mat}
        </RoundedBox>
      ))}
      {/* back cushions */}
      {[-0.99, 0, 0.99].map(x => (
        <RoundedBox
          key={x}
          args={[0.97, 0.5, 0.3]}
          radius={0.1}
          smoothness={4}
          position={[x, 0.94, -0.2]}
          rotation={[-0.16, 0, 0]}
          castShadow
          receiveShadow>
          {mat}
        </RoundedBox>
      ))}
      {/* throw pillows */}
      <RoundedBox args={[0.56, 0.52, 0.2]} radius={0.08} smoothness={4} position={[-1.2, 0.98, 0.06]} rotation={[-0.2, 0.35, 0.08]} castShadow>
        <meshStandardMaterial color={accent} map={map} roughness={1} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.5, 0.18]} radius={0.08} smoothness={4} position={[1.15, 0.96, 0.08]} rotation={[-0.2, -0.3, -0.05]} castShadow>
        <meshStandardMaterial color="#c9c3b5" map={map} roughness={1} />
      </RoundedBox>
    </group>
  );
}

/* ------------------------------------------------------------ Coffee table */

export function CoffeeTable({ position }: { position: [number, number, number] }) {
  const big = useDisposable(() => travertineBlock(1, 1), []);
  const small = useDisposable(() => travertineBlock(0.7, 0.7), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.4, 64]} />
        <meshStandardMaterial color="#e8dfcb" map={big} roughness={0.5} />
      </mesh>
      <mesh position={[1.15, 0.31, 0.38]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.62, 64]} />
        <meshStandardMaterial color="#d9cfb9" map={small} roughness={0.5} />
      </mesh>
      {/* objects on the table */}
      <group position={[-0.1, 0.4, 0.05]}>
        <mesh position={[0, 0.04, 0]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.55, 0.08, 0.4]} />
          <meshStandardMaterial color="#2b2b2b" roughness={0.9} />
        </mesh>
        <mesh position={[0.02, 0.1, 0]} rotation={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.46, 0.05, 0.34]} />
          <meshStandardMaterial color={SIGNAL} roughness={0.9} />
        </mesh>
        <mesh position={[-0.02, 0.14, 0]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.38, 0.04, 0.28]} />
          <meshStandardMaterial color="#e7e4de" roughness={0.9} />
        </mesh>
      </group>
      <Vase position={[0.38, 0.4, -0.22]} height={0.34} color="#ece6d8" />
      <Vase position={[1.15, 0.62, 0.38]} height={0.3} color="#2b2b2b" rough={0.35} />
    </group>
  );
}

/* ------------------------------------------------------------------- Vase */

export function Vase({
  position,
  height = 0.4,
  color = "#ece6d8",
  rough = 0.7,
}: {
  position: [number, number, number];
  height?: number;
  color?: string;
  rough?: number;
}) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const profile: Array<[number, number]> = [
      [0.0, 0.0],
      [0.5, 0.0],
      [0.8, 0.12],
      [1.0, 0.35],
      [0.88, 0.62],
      [0.45, 0.86],
      [0.36, 1.0],
    ];
    profile.forEach(([r, y]) => pts.push(new THREE.Vector2(r * 0.5, y)));
    return new THREE.LatheGeometry(pts, 36);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh position={position} scale={[height, height, height]} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  );
}

/* ------------------------------------------------------------ Barrel chair */

export function BarrelChair({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const map = useDisposable(() => boucleTexture(4, 4), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* legs */}
      {[
        [0.34, 0.34],
        [-0.34, 0.34],
        [0.34, -0.34],
        [-0.34, -0.34],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.09, z]} castShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.18, 12]} />
          <meshStandardMaterial color={INK} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* seat */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.26, 48]} />
        <meshStandardMaterial color={SIGNAL} map={map} bumpMap={map} bumpScale={0.8} roughness={1} />
      </mesh>
      {/* seat cushion */}
      <mesh position={[0, 0.47, 0.05]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.44, 0.12, 48]} />
        <meshStandardMaterial color="#ff7a45" map={map} roughness={1} />
      </mesh>
      {/* curved back shell: open toward +z */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.58, 0.9, 48, 1, true, Math.PI * 0.32, Math.PI * 1.36]} />
        <meshStandardMaterial color={SIGNAL} map={map} bumpMap={map} bumpScale={0.8} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* top rim */}
      <mesh position={[0, 1.23, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.035, 12, 48, Math.PI * 1.36]} />
        <meshStandardMaterial color={SIGNAL} map={map} roughness={1} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------- Pouf */

export function Pouf({ position, fabric }: { position: [number, number, number]; fabric: FabricPreset }) {
  const map = useDisposable(() => boucleTexture(3, 3), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.46, 0.44, 40]} />
        <meshStandardMaterial color={fabric.color} map={map} bumpMap={map} bumpScale={0.8} roughness={1} />
      </mesh>
    </group>
  );
}

/* --------------------------------------------------------------------- Rug */

export function Rug({ position, radius }: { position: [number, number, number]; radius: number }) {
  const map = rugTexture();
  return (
    <mesh position={position} receiveShadow>
      <cylinderGeometry args={[radius, radius, 0.02, 96]} />
      <meshStandardMaterial attach="material-0" color="#e9e4d8" roughness={1} />
      <meshStandardMaterial attach="material-1" color="#ffffff" map={map} roughness={1} />
      <meshStandardMaterial attach="material-2" color="#d9d3c4" roughness={1} />
    </mesh>
  );
}

/* ---------------------------------------------------------------- Arc lamp */

export function ArcLamp({
  lamp,
  hovered,
  position,
}: {
  lamp: LampRef;
  hovered: boolean;
  position: [number, number, number];
}) {
  const light = useRef<THREE.PointLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, 0.08, 0],
        [0, 1.2, -0.04],
        [0.05, 2.3, -0.2],
        [0.35, 3.05, -0.6],
        [0.95, 3.4, -1.05],
        [1.55, 3.22, -1.4],
        [1.82, 2.82, -1.52],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z))
    );
    return new THREE.TubeGeometry(curve, 80, 0.028, 10, false);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const level = lamp.current;
    if (light.current) light.current.intensity = level * 26;
    if (bulb.current) bulb.current.emissiveIntensity = 0.35 + level * 4.2;
    if (shade.current) shade.current.emissiveIntensity = hovered ? 0.5 : 0;
  });

  return (
    <group position={position} userData={{ part: "lamp" }}>
      {/* base */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.38, 0.12, 48]} />
        <meshStandardMaterial color="#e2d9c4" roughness={0.45} />
      </mesh>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={INK} metalness={0.7} roughness={0.35} />
      </mesh>
      {/* dome shade */}
      <group position={[1.82, 2.82, -1.52]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <sphereGeometry args={[0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            ref={shade}
            color="#d6a24a"
            metalness={0.85}
            roughness={0.3}
            side={THREE.DoubleSide}
            emissive="#ffffff"
            emissiveIntensity={0}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.15, 24, 16]} />
          <meshStandardMaterial ref={bulb} color="#fff1d6" emissive="#ffb868" emissiveIntensity={1} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, -0.15, 0]} color="#ffb36b" distance={10} decay={1.6} intensity={0} />
        {/* invisible, generous hit target so the lamp is easy to tap */}
        <mesh position={[0, 0, 0]} userData={{ part: "lamp" }}>
          <sphereGeometry args={[0.65, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

/* --------------------------------------------------------------- Table lamp */

export function TableLamp({ lamp, position }: { lamp: LampRef; position: [number, number, number] }) {
  const light = useRef<THREE.PointLight>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    const level = lamp.current;
    if (light.current) light.current.intensity = level * 7;
    if (shade.current) shade.current.emissiveIntensity = 0.12 + level * 1.6;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <sphereGeometry args={[0.14, 24, 16]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 10]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 0.26, 32, 1, true]} />
        <meshStandardMaterial
          ref={shade}
          color="#f1e6cf"
          emissive="#ffb868"
          emissiveIntensity={0.2}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[0, 0.45, 0]} color="#ffb36b" distance={6} decay={1.8} intensity={0} />
    </group>
  );
}

/* ------------------------------------------------------------------- Plant */

const LEAVES = Array.from({ length: 22 }, (_, i) => {
  const t = i / 21;
  const angle = i * 2.399963; // golden angle
  return {
    angle,
    y: 0.75 + t * 1.5,
    reach: 0.22 + (1 - Math.abs(t - 0.45)) * 0.26,
    tilt: -0.5 + t * 0.9,
    size: 0.62 + (1 - t) * 0.38,
    tone: i % 3,
  };
});

export function Plant({ position, animate }: { position: [number, number, number]; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 16, 10), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    if (!group.current || !animate) return;
    const t = clock.elapsedTime;
    group.current.rotation.z = Math.sin(t * 0.7) * 0.018;
    group.current.rotation.x = Math.cos(t * 0.55) * 0.012;
  });
  const tones = ["#3b4a34", "#46583c", "#2f3d2b"];
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.28, 0.6, 32]} />
        <meshStandardMaterial color="#9b968c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.04, 32]} />
        <meshStandardMaterial color="#2a211a" roughness={1} />
      </mesh>
      <group ref={group} position={[0, 0.6, 0]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 1.8, 8]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        {LEAVES.map((leaf, i) => (
          <group key={i} position={[0, leaf.y - 0.6, 0]} rotation={[0, leaf.angle, 0]}>
            <mesh
              position={[leaf.reach, 0, 0]}
              rotation={[0, 0, leaf.tilt]}
              scale={[0.34 * leaf.size, 0.028, 0.2 * leaf.size]}
              geometry={geometry}
              castShadow>
              <meshStandardMaterial color={tones[leaf.tone]} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* --------------------------------------------------------------- Sideboard */

export function Sideboard({ lamp, position }: { lamp: LampRef; position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.56, 0.52]} />
        <meshStandardMaterial color="#8f8c85" roughness={0.88} />
      </mesh>
      {/* recessed plinth */}
      <mesh position={[0, 0.07, -0.02]} castShadow>
        <boxGeometry args={[2.3, 0.14, 0.44]} />
        <meshStandardMaterial color={INK} roughness={0.8} />
      </mesh>
      {/* door seams */}
      {[-0.42, 0.42].map(x => (
        <mesh key={x} position={[x, 0.42, 0.265]}>
          <boxGeometry args={[0.012, 0.5, 0.004]} />
          <meshStandardMaterial color="#3a3935" />
        </mesh>
      ))}
      <Vase position={[-0.8, 0.7, 0]} height={0.55} color="#ece6d8" />
      <Vase position={[-0.45, 0.7, 0.05]} height={0.32} color="#b8664a" />
      <TableLamp lamp={lamp} position={[0.85, 0.7, 0]} />
      <mesh position={[0.2, 0.74, 0.02]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.42, 0.08, 0.3]} />
        <meshStandardMaterial color="#e7e4de" roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 0.8, 0.02]} rotation={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.1, 20, 14]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  );
}

/* ----------------------------------------------------------- Wall pictures */

export function ArtFrame({ position }: { position: [number, number, number] }) {
  const map = artTexture();
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.62, 2.02, 0.06]} />
        <meshStandardMaterial color={INK} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.033]}>
        <planeGeometry args={[1.5, 1.9]} />
        <meshStandardMaterial map={map} roughness={0.9} />
      </mesh>
    </group>
  );
}

export function RoundMirror({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.05, 64]} />
        <meshStandardMaterial color={INK} roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.57, 0.57, 0.01, 64]} />
        <meshStandardMaterial color="#e9eef2" metalness={1} roughness={0.06} envMapIntensity={1.4} />
      </mesh>
    </group>
  );
}
