import { ContactShadows, Environment, Lightformer, Sparkles } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  ArcLamp,
  ArtFrame,
  BarrelChair,
  CoffeeTable,
  Plant,
  Pouf,
  RoundMirror,
  Rug,
  Sideboard,
  Sofa,
} from "./Furniture";
import { MOODS, type FabricPreset, type FloorPreset, type MoodId, type RoomPart, type WallPreset } from "./presets";
import { floorTexture, wallTexture } from "./textures";

export interface RoomProps {
  wall: WallPreset;
  floor: FloorPreset;
  fabric: FabricPreset;
  mood: MoodId;
  quality: "low" | "high";
  reducedMotion: boolean;
  hovered?: RoomPart | null;
  onHover?: (part: RoomPart | null) => void;
  onPick?: (part: RoomPart) => void;
}

/** World-space anchor points reused by camera chapters and annotations. */
export const ROOM = {
  half: 4,
  windowCenter: new THREE.Vector3(1.4, 2.1, -4.15),
  sofa: new THREE.Vector3(-1.3, 0.8, -2.85),
};

function archPath(path: THREE.Path, cx: number, y0: number, width: number, straight: number) {
  const r = width / 2;
  path.moveTo(cx - r, y0);
  path.lineTo(cx + r, y0);
  path.lineTo(cx + r, y0 + straight);
  path.absarc(cx, y0 + straight, r, 0, Math.PI, false);
  path.lineTo(cx - r, y0);
}

/** Resolve which room part the pointer is over, treating un-tagged objects as occluders. */
function partFromEvent(e: ThreeEvent<PointerEvent | MouseEvent>): RoomPart | null {
  for (const hit of e.intersections) {
    let o: THREE.Object3D | null = hit.object;
    let ignored = false;
    while (o) {
      if (o.userData.noPick) {
        ignored = true;
        break;
      }
      if (o.userData.part) return o.userData.part as RoomPart;
      o = o.parent;
    }
    if (!ignored) return null;
  }
  return null;
}

const SKY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uGlow;
  varying vec2 vUv;
  void main() {
    vec3 col = mix(uBottom, uTop, smoothstep(0.05, 0.95, vUv.y));
    float d = distance(vUv, vec2(0.34, 0.46));
    col += uGlow * smoothstep(0.55, 0.0, d) * 0.55;
    col += vec3(1.0, 0.96, 0.88) * smoothstep(0.075, 0.045, d);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
const SHAFT_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying float vZ;
  void main() {
    float fade = pow(1.0 - clamp(vZ, 0.0, 1.0), 1.5) * smoothstep(0.0, 0.06, vZ);
    gl_FragColor = vec4(uColor, uOpacity * fade);
    #include <colorspace_fragment>
  }
`;
const SHAFT_VERTEX = /* glsl */ `
  varying float vZ;
  void main() {
    vZ = position.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function Room({ wall, floor, fabric, mood, quality, reducedMotion, hovered = null, onHover, onPick }: RoomProps) {
  const { scene, gl } = useThree();
  const target = MOODS[mood];

  /* ------------------------------------------------------------ Materials */
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: wall.color, roughness: wall.roughness }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: floor.color }), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = wallTexture(wall.finish, 1 / 3.2, 1 / 3.2);
    wallMat.map = map;
    wallMat.bumpMap = map;
    wallMat.bumpScale = wall.finish === "concrete" ? 1.1 : 0.5;
    wallMat.roughness = wall.roughness;
    wallMat.needsUpdate = true;
    return () => map.dispose();
  }, [wall.finish, wall.roughness, wallMat]);

  useEffect(() => {
    const map = floorTexture(floor.kind);
    floorMat.map = map;
    floorMat.roughness = floor.roughness;
    floorMat.metalness = floor.metalness;
    floorMat.needsUpdate = true;
    return () => map.dispose();
  }, [floor.kind, floor.roughness, floor.metalness, floorMat]);

  useEffect(
    () => () => {
      wallMat.dispose();
      floorMat.dispose();
    },
    [wallMat, floorMat]
  );

  /* ------------------------------------------------------------- Geometry */
  const wallGeometries = useMemo(() => {
    const back = new THREE.Shape();
    back.moveTo(-4, 0);
    back.lineTo(4.3, 0);
    back.lineTo(4.3, 4.4);
    back.lineTo(-4, 4.4);
    back.closePath();
    const hole = new THREE.Path();
    archPath(hole, 1.4, 0.7, 2.2, 1.7);
    back.holes.push(hole);

    const left = new THREE.Shape();
    left.moveTo(-4.3, 0);
    left.lineTo(4.3, 0);
    left.lineTo(4.3, 4.4);
    left.lineTo(-4.3, 4.4);
    left.closePath();

    const opts = { depth: 0.3, bevelEnabled: false, curveSegments: 40 };
    const frameOuter = new THREE.Shape();
    archPath(frameOuter, 1.4, 0.7, 2.2, 1.7);
    const frameHole = new THREE.Path();
    archPath(frameHole, 1.4, 0.76, 2.08, 1.7);
    frameOuter.holes.push(frameHole);

    const shaftShape = new THREE.Shape();
    archPath(shaftShape, 0, -1.4, 2.1, 1.7);

    return {
      back: new THREE.ExtrudeGeometry(back, opts),
      left: new THREE.ExtrudeGeometry(left, opts),
      frame: new THREE.ExtrudeGeometry(frameOuter, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }),
      shaft: new THREE.ExtrudeGeometry(shaftShape, { depth: 1, bevelEnabled: false, curveSegments: 32 }),
    };
  }, []);
  useEffect(
    () => () => {
      Object.values(wallGeometries).forEach(g => g.dispose());
    },
    [wallGeometries]
  );

  /* -------------------------------------------------------- Mood animation */
  const sun = useRef<THREE.DirectionalLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const shaftGroup = useRef<THREE.Group>(null);
  const skyMat = useRef<THREE.ShaderMaterial>(null);
  const shaftMat = useRef<THREE.ShaderMaterial>(null);
  const lamp = useRef(target.lampIntensity);

  const cur = useRef({
    sunI: target.sunIntensity,
    keyI: target.keyIntensity,
    hemiI: target.hemiIntensity,
    env: target.envIntensity,
    exposure: target.exposure,
    shaft: target.shaftOpacity,
    sunColor: new THREE.Color(target.sunColor),
    keyColor: new THREE.Color(target.keyColor),
    hemiSky: new THREE.Color(target.hemiSky),
    hemiGround: new THREE.Color(target.hemiGround),
    skyTop: new THREE.Color(target.skyTop),
    skyBottom: new THREE.Color(target.skyBottom),
    glow: new THREE.Color(target.glow),
    sunPos: new THREE.Vector3(...target.sunPosition),
  });
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);

  const skyUniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(target.skyTop) },
      uBottom: { value: new THREE.Color(target.skyBottom) },
      uGlow: { value: new THREE.Color(target.glow) },
    }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shaftUniforms = useMemo(
    () => ({ uOpacity: { value: target.shaftOpacity }, uColor: { value: new THREE.Color(target.sunColor) } }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useFrame((_, delta) => {
    const c = cur.current;
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 3.2);
    const lerp = (a: number, b: number) => a + (b - a) * k;

    c.sunI = lerp(c.sunI, target.sunIntensity);
    c.keyI = lerp(c.keyI, target.keyIntensity);
    c.hemiI = lerp(c.hemiI, target.hemiIntensity);
    c.env = lerp(c.env, target.envIntensity);
    c.exposure = lerp(c.exposure, target.exposure);
    c.shaft = lerp(c.shaft, target.shaftOpacity);
    lamp.current = lerp(lamp.current, target.lampIntensity);
    c.sunColor.lerp(tmpColor.set(target.sunColor), k);
    c.keyColor.lerp(tmpColor.set(target.keyColor), k);
    c.hemiSky.lerp(tmpColor.set(target.hemiSky), k);
    c.hemiGround.lerp(tmpColor.set(target.hemiGround), k);
    c.skyTop.lerp(tmpColor.set(target.skyTop), k);
    c.skyBottom.lerp(tmpColor.set(target.skyBottom), k);
    c.glow.lerp(tmpColor.set(target.glow), k);
    c.sunPos.lerp(tmpVec.set(...target.sunPosition), k);

    if (sun.current) {
      sun.current.intensity = c.sunI;
      sun.current.color.copy(c.sunColor);
      sun.current.position.copy(c.sunPos);
    }
    if (key.current) {
      key.current.intensity = c.keyI;
      key.current.color.copy(c.keyColor);
    }
    if (hemi.current) {
      hemi.current.intensity = c.hemiI;
      hemi.current.color.copy(c.hemiSky);
      hemi.current.groundColor.copy(c.hemiGround);
    }
    scene.environmentIntensity = c.env;
    gl.toneMappingExposure = c.exposure;

    skyUniforms.uTop.value.copy(c.skyTop);
    skyUniforms.uBottom.value.copy(c.skyBottom);
    skyUniforms.uGlow.value.copy(c.glow);
    shaftUniforms.uOpacity.value = c.shaft;
    shaftUniforms.uColor.value.copy(c.sunColor);

    // Orient and size the light shaft along the current sun direction.
    if (shaftGroup.current) {
      tmpVec.copy(c.sunPos).negate().normalize(); // direction light travels
      tmpTarget.copy(ROOM.windowCenter).add(tmpVec);
      shaftGroup.current.lookAt(tmpTarget);
      const length = 3.4 / Math.max(0.2, -tmpVec.y);
      shaftGroup.current.scale.set(1, 1, length);
    }

    // Colour crossfade and hover feedback
    wallMat.color.lerp(tmpColor.set(wall.color), k);
    wallMat.emissive.set("#ffffff");
    wallMat.emissiveIntensity = hovered === "wall" ? 0.06 : 0;
    floorMat.color.lerp(tmpColor.set(floor.color), k);
    floorMat.emissive.set("#ffffff");
    floorMat.emissiveIntensity = hovered === "floor" ? 0.06 : 0;
  });

  const shadowSize = quality === "high" ? 2048 : 1024;

  return (
    <group
      onPointerMove={e => {
        if (!onHover) return;
        onHover(partFromEvent(e));
      }}
      onPointerOut={() => onHover?.(null)}
      onClick={e => {
        if (!onPick || e.delta > 6) return;
        const part = partFromEvent(e);
        if (part) {
          e.stopPropagation();
          onPick(part);
        }
      }}>
      {/* ---------------------------------------------------------- Lights */}
      <hemisphereLight ref={hemi} intensity={target.hemiIntensity} color={target.hemiSky} groundColor={target.hemiGround} />
      <directionalLight
        ref={sun}
        position={target.sunPosition}
        intensity={target.sunIntensity}
        color={target.sunColor}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={quality === "high" ? 4 : 2}
      />
      <directionalLight
        ref={key}
        position={[6, 9, 10]}
        intensity={target.keyIntensity}
        color={target.keyColor}
        castShadow={quality === "high"}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0006}
        shadow-normalBias={0.05}
        shadow-radius={5}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 7, 1]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.8} position={[-7, 3, 5]} rotation-y={Math.PI / 2.4} scale={[8, 5, 1]} color="#fff4e6" />
        <Lightformer form="rect" intensity={1.4} position={[8, 2.5, 6]} rotation-y={-Math.PI / 2.4} scale={[8, 5, 1]} color="#e9f0ff" />
        <Lightformer form="rect" intensity={1.2} position={[0, 2.5, -9]} scale={[10, 5, 1]} color="#ffffff" />
      </Environment>

      {/* ------------------------------------------------------ Architecture */}
      <mesh position={[0, -0.15, 0]} receiveShadow castShadow userData={{ part: "floor" }}>
        <boxGeometry args={[8.6, 0.3, 8.6]} />
        <meshStandardMaterial attach="material-0" color="#8f8c85" roughness={0.9} />
        <meshStandardMaterial attach="material-1" color="#8f8c85" roughness={0.9} />
        <primitive object={floorMat} attach="material-2" />
        <meshStandardMaterial attach="material-3" color="#6f6c66" roughness={0.9} />
        <meshStandardMaterial attach="material-4" color="#8f8c85" roughness={0.9} />
        <meshStandardMaterial attach="material-5" color="#8f8c85" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.4, 0]} receiveShadow>
        <boxGeometry args={[9.3, 0.2, 9.3]} />
        <meshStandardMaterial color="#1c1c1b" roughness={0.7} />
      </mesh>

      {/* back wall with arched window */}
      <mesh geometry={wallGeometries.back} material={wallMat} position={[0, 0, -4.3]} castShadow receiveShadow userData={{ part: "wall" }} />
      {/* left wall */}
      <mesh
        geometry={wallGeometries.left}
        material={wallMat}
        position={[-4.3, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
        userData={{ part: "wall" }}
      />

      {/* steel window frame */}
      <group userData={{ noPick: false }}>
        <mesh geometry={wallGeometries.frame} position={[0, 0, -4.2]} castShadow>
          <meshStandardMaterial color="#1c1c1b" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[1.4, 1.6, -4.17]}>
          <boxGeometry args={[0.05, 1.8, 0.05]} />
          <meshStandardMaterial color="#1c1c1b" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[1.4, 2.4, -4.17]}>
          <boxGeometry args={[2.1, 0.05, 0.05]} />
          <meshStandardMaterial color="#1c1c1b" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[1.4, 0.66, -3.95]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.08, 0.34]} />
          <meshStandardMaterial color="#e2d9c4" roughness={0.6} />
        </mesh>
      </group>

      {/* sky behind the window */}
      <group userData={{ noPick: true }}>
        <mesh position={[1.4, 2.3, -4.95]} raycast={() => null}>
          <planeGeometry args={[5.4, 6.4]} />
          <shaderMaterial ref={skyMat} uniforms={skyUniforms} vertexShader={SKY_VERTEX} fragmentShader={SKY_FRAGMENT} />
        </mesh>
        {/* volumetric light shaft */}
        <group ref={shaftGroup} position={ROOM.windowCenter}>
          <mesh geometry={wallGeometries.shaft} renderOrder={5} raycast={() => null}>
            <shaderMaterial
              ref={shaftMat}
              uniforms={shaftUniforms}
              vertexShader={SHAFT_VERTEX}
              fragmentShader={SHAFT_FRAGMENT}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
        <Sparkles
          count={quality === "high" ? 70 : 28}
          scale={[7, 4.2, 6]}
          position={[0.6, 2.2, -1.2]}
          size={quality === "high" ? 2.4 : 3}
          speed={reducedMotion ? 0 : 0.25}
          opacity={0.55}
          color="#fff6e6"
        />
      </group>

      {/* ----------------------------------------------------------- Objects */}
      <Rug position={[0.2, 0.011, -0.5]} radius={2.7} />
      <Sofa fabric={fabric} hovered={hovered === "sofa"} position={[-1.3, 0, -2.85]} />
      <CoffeeTable position={[-0.9, 0, -0.45]} />
      <BarrelChair position={[2.35, 0, -0.55]} rotationY={-1.15} />
      <Pouf position={[0.9, 0, 1.45]} fabric={fabric} />
      <ArcLamp lamp={lamp} hovered={hovered === "lamp"} position={[-3.3, 0, -0.9]} />
      <Sideboard lamp={lamp} position={[-3.74, 0, 1.75]} />
      <Plant position={[3.3, 0, -3.3]} animate={!reducedMotion} />
      <ArtFrame position={[-1.3, 2.4, -3.95]} />
      <RoundMirror position={[-3.96, 2.05, 1.75]} />

      <ContactShadows position={[0, -0.499, 0]} opacity={0.5} scale={24} blur={3.2} far={2.2} resolution={512} frames={24} color="#000000" />
    </group>
  );
}
