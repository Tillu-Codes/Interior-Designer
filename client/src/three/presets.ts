export type MoodId = "morning" | "golden" | "evening";
export type RoomPart = "wall" | "floor" | "sofa" | "lamp";

export interface WallPreset {
  id: string;
  name: string;
  /** Hex colour applied to the wall material. */
  color: string;
  finish: "concrete" | "plaster";
  roughness: number;
}

export interface FloorPreset {
  id: string;
  name: string;
  color: string;
  kind: "oak" | "smoked" | "travertine" | "terrazzo" | "concrete";
  roughness: number;
  metalness: number;
}

export interface FabricPreset {
  id: string;
  name: string;
  color: string;
}

export const WALLS: WallPreset[] = [
  { id: "concrete", name: "Raw concrete", color: "#bdbab2", finish: "concrete", roughness: 0.95 },
  { id: "bone", name: "Bone limewash", color: "#e2dccf", finish: "plaster", roughness: 0.98 },
  { id: "clay", name: "Burnt clay", color: "#b8664a", finish: "plaster", roughness: 0.96 },
  { id: "sage", name: "Dry sage", color: "#8e9885", finish: "plaster", roughness: 0.96 },
  { id: "ink", name: "Charcoal", color: "#3b3c3f", finish: "plaster", roughness: 0.92 },
];

export const FLOORS: FloorPreset[] = [
  { id: "oak", name: "Natural oak", color: "#d9b98c", kind: "oak", roughness: 0.62, metalness: 0 },
  { id: "smoked", name: "Smoked oak", color: "#8b6a4f", kind: "smoked", roughness: 0.6, metalness: 0 },
  { id: "travertine", name: "Travertine", color: "#e6dcc6", kind: "travertine", roughness: 0.55, metalness: 0 },
  { id: "terrazzo", name: "Terrazzo", color: "#e1ddd3", kind: "terrazzo", roughness: 0.42, metalness: 0 },
  { id: "polished", name: "Polished concrete", color: "#a5a29b", kind: "concrete", roughness: 0.38, metalness: 0.05 },
];

export const FABRICS: FabricPreset[] = [
  { id: "bone", name: "Bone bouclé", color: "#e6e0d3" },
  { id: "graphite", name: "Graphite wool", color: "#4a4b4f" },
  { id: "signal", name: "Signal orange", color: "#ff5a1f" },
  { id: "olive", name: "Olive linen", color: "#7a7d5f" },
  { id: "clay", name: "Clay velvet", color: "#b78a72" },
];

export interface MoodPreset {
  id: MoodId;
  label: string;
  sunColor: string;
  sunIntensity: number;
  /** Direction the window light comes from (position of the "sun" behind the back wall). */
  sunPosition: [number, number, number];
  keyColor: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  envIntensity: number;
  lampIntensity: number;
  skyTop: string;
  skyBottom: string;
  glow: string;
  shaftOpacity: number;
  exposure: number;
}

export const MOODS: Record<MoodId, MoodPreset> = {
  morning: {
    id: "morning",
    label: "Morning",
    sunColor: "#fff1da",
    sunIntensity: 4.2,
    sunPosition: [-1.5, 8.5, -10],
    keyColor: "#f4f1ea",
    keyIntensity: 0.9,
    hemiSky: "#eaf1f7",
    hemiGround: "#b9b2a6",
    hemiIntensity: 0.75,
    envIntensity: 0.95,
    lampIntensity: 0,
    skyTop: "#cfe2f2",
    skyBottom: "#fbf6ea",
    glow: "#ffffff",
    shaftOpacity: 0.1,
    exposure: 1.05,
  },
  golden: {
    id: "golden",
    label: "Golden hour",
    sunColor: "#ff9d4d",
    sunIntensity: 4.6,
    sunPosition: [-2.2, 4.4, -10],
    keyColor: "#ffd2a1",
    keyIntensity: 0.65,
    hemiSky: "#ffd9b0",
    hemiGround: "#8b6a52",
    hemiIntensity: 0.5,
    envIntensity: 0.6,
    lampIntensity: 0.45,
    skyTop: "#f0a06a",
    skyBottom: "#ffe3b8",
    glow: "#ffb877",
    shaftOpacity: 0.16,
    exposure: 1.05,
  },
  evening: {
    id: "evening",
    label: "Evening",
    sunColor: "#8da2ff",
    sunIntensity: 0.9,
    sunPosition: [-2.5, 6.5, -10],
    keyColor: "#9aa7d6",
    keyIntensity: 0.18,
    hemiSky: "#3a4470",
    hemiGround: "#14110f",
    hemiIntensity: 0.22,
    envIntensity: 0.16,
    lampIntensity: 1,
    skyTop: "#0f1230",
    skyBottom: "#4d3f6e",
    glow: "#6f7fd0",
    shaftOpacity: 0.05,
    exposure: 1.25,
  },
};

export const MOOD_ORDER: MoodId[] = ["morning", "golden", "evening"];

export interface RoomConfig {
  wall: WallPreset;
  floor: FloorPreset;
  fabric: FabricPreset;
  mood: MoodId;
}

export const DEFAULT_CONFIG = {
  wall: WALLS[0],
  floor: FLOORS[0],
  fabric: FABRICS[0],
  mood: "golden" as MoodId,
};

export function nextOf<T>(list: readonly T[], current: T): T {
  const index = list.indexOf(current);
  return list[(index + 1) % list.length];
}
