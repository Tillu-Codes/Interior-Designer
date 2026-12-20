import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { FabricPreset, FloorPreset, MoodId, RoomPart, WallPreset } from "./presets";
import { Room } from "./Room";
import type { Quality } from "./SceneCanvas";

interface ConfiguratorSceneProps {
  wall: WallPreset;
  floor: FloorPreset;
  fabric: FabricPreset;
  mood: MoodId;
  quality: Quality;
  reducedMotion: boolean;
  hovered: RoomPart | null;
  onHover: (part: RoomPart | null) => void;
  onPick: (part: RoomPart) => void;
  onInteract: () => void;
}

const TARGET = new THREE.Vector3(0, 1.25, -0.6);

function Framing() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    cam.fov = aspect < 1.4 ? 30 * Math.min(1.9, Math.pow(1.4 / aspect, 0.75)) : 30;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export function ConfiguratorScene({
  wall,
  floor,
  fabric,
  mood,
  quality,
  reducedMotion,
  hovered,
  onHover,
  onPick,
  onInteract,
}: ConfiguratorSceneProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const gl = useThree(state => state.gl);

  // Let vertical swipes scroll the page on touch devices; horizontal drags rotate the room.
  useEffect(() => {
    gl.domElement.style.touchAction = "pan-y";
  }, [gl]);

  return (
    <>
      <Framing />
      <OrbitControls
        ref={controls}
        makeDefault
        target={TARGET}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.55}
        minPolarAngle={0.95}
        maxPolarAngle={1.32}
        minAzimuthAngle={-0.22}
        maxAzimuthAngle={1.05}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.ROTATE }}
        onStart={() => {
          gl.domElement.style.touchAction = "pan-y";
          onInteract();
        }}
      />
      <Room
        wall={wall}
        floor={floor}
        fabric={fabric}
        mood={mood}
        quality={quality}
        reducedMotion={reducedMotion}
        hovered={hovered}
        onHover={onHover}
        onPick={onPick}
      />
    </>
  );
}
