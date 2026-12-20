import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";
import * as THREE from "three";

export type Quality = "low" | "high";

/** Pick a render budget from viewport and device hints. */
export function pickQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.innerWidth < 900;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return small || weak ? "low" : "high";
}

interface BoundaryProps {
  fallback: ReactNode;
  onError?: (error: Error) => void;
  children: ReactNode;
}

/** If anything in the 3D tree throws, fall back to the static photograph instead of a blank page. */
export class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error("[3D] Scene failed, using static fallback:", error);
    this.props.onError?.(error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface SceneCanvasProps {
  children: ReactNode;
  quality: Quality;
  fov: number;
  position: [number, number, number];
  active: boolean;
  /** Vertical touch-action so phone users can still scroll past the canvas. */
  touchAction?: "pan-y" | "auto" | "none";
  label: string;
  onContextLost?: () => void;
}

export function SceneCanvas({
  children,
  quality,
  fov,
  position,
  active,
  touchAction = "pan-y",
  label,
  onContextLost,
}: SceneCanvasProps) {
  return (
    <Canvas
      aria-label={label}
      role="img"
      shadows
      frameloop={active ? "always" : "never"}
      dpr={[1, quality === "high" ? 2 : 1.5]}
      camera={{ fov, position, near: 0.1, far: 120 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      style={{ touchAction, width: "100%", height: "100%" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", event => {
          event.preventDefault();
          onContextLost?.();
        });
      }}>
      {children}
    </Canvas>
  );
}
