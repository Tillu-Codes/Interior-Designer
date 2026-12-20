import { IMAGES } from "@/config/site";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { detectWebGL } from "@/lib/webgl";
import { ConfiguratorScene } from "@/three/ConfiguratorScene";
import {
  DEFAULT_CONFIG,
  FABRICS,
  FLOORS,
  MOODS,
  WALLS,
  nextOf,
  type FabricPreset,
  type FloorPreset,
  type MoodId,
  type RoomPart,
  type WallPreset,
} from "@/three/presets";
import { SceneBoundary, SceneCanvas, pickQuality } from "@/three/SceneCanvas";
import { useInView } from "framer-motion";
import { ArrowRight, Dices, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { MoodSwitch } from "./MoodSwitch";
import { Reveal, SectionHead } from "./Reveal";

const FLOOR_PATTERN: Record<FloorPreset["kind"], string> = {
  oak: "repeating-linear-gradient(0deg, rgba(60,35,10,.22) 0 1px, transparent 1px 10px)",
  smoked: "repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 10px)",
  travertine: "repeating-linear-gradient(0deg, rgba(120,95,60,.22) 0 2px, transparent 2px 7px)",
  terrazzo:
    "radial-gradient(circle at 22% 30%, #2b2b2b 0 2px, transparent 2.5px), radial-gradient(circle at 72% 62%, #ff5a1f 0 2px, transparent 2.5px), radial-gradient(circle at 45% 82%, #fff 0 3px, transparent 3.5px), radial-gradient(circle at 85% 20%, #8e8a82 0 2px, transparent 2.5px)",
  concrete: "var(--noise-light)",
};

function swatchStyle(color: string, pattern?: string): CSSProperties {
  return { backgroundColor: color, backgroundImage: pattern };
}

const FABRIC_PATTERN =
  "radial-gradient(circle at 30% 30%, rgba(255,255,255,.35) 0 1.2px, transparent 1.6px), radial-gradient(circle at 70% 65%, rgba(0,0,0,.2) 0 1.2px, transparent 1.6px)";

interface SwatchGroupProps<T extends { id: string; name: string }> {
  title: string;
  index: string;
  items: T[];
  value: T;
  onChange: (item: T) => void;
  style: (item: T) => CSSProperties;
}

function SwatchGroup<T extends { id: string; name: string }>({ title, index, items, value, onChange, style }: SwatchGroupProps<T>) {
  return (
    <fieldset className="border-t border-concrete/25 pt-4">
      <legend className="sr-only">{title}</legend>
      <div className="mb-3 flex items-baseline justify-between gap-3" aria-hidden>
        <p className="label flex items-center gap-2">
          <span className="text-signal">{index}</span> {title}
        </p>
        <p className="label text-ash">{value.name}</p>
      </div>
      <div role="radiogroup" aria-label={title} className="grid grid-cols-5 gap-2">
        {items.map(item => {
          const selected = item.id === value.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.name}
              title={item.name}
              onClick={() => onChange(item)}
              className={cn(
                "relative aspect-square min-h-[44px] border-[1.5px] transition-transform duration-150 hover:-translate-y-0.5",
                selected ? "border-signal shadow-[3px_3px_0_0_#ff5a1f]" : "border-concrete/50"
              )}
              style={style(item)}>
              {selected && (
                <span aria-hidden className="absolute -right-px -top-px h-3 w-3 bg-signal" />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

const PART_LABEL: Record<RoomPart, string> = {
  wall: "Wall finish",
  floor: "Floor",
  sofa: "Sofa fabric",
  lamp: "Lighting",
};

interface ConfiguratorProps {
  onSendPalette: (summary: string) => void;
}

export function Configurator({ onSendPalette }: ConfiguratorProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { margin: "200px 0px 200px 0px" });
  const webgl = useMemo(() => detectWebGL(), []);
  const quality = useMemo(() => pickQuality(), []);

  const [wall, setWall] = useState<WallPreset>(DEFAULT_CONFIG.wall);
  const [floor, setFloor] = useState<FloorPreset>(DEFAULT_CONFIG.floor);
  const [fabric, setFabric] = useState<FabricPreset>(DEFAULT_CONFIG.fabric);
  const [mood, setMood] = useState<MoodId>("golden");
  const [hovered, setHovered] = useState<RoomPart | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [announce, setAnnounce] = useState("");

  const summary = `${wall.name} walls, ${floor.name} floor, ${fabric.name} sofa, ${MOODS[mood].label.toLowerCase()} light`;

  const handleHover = useCallback((part: RoomPart | null) => {
    setHovered(prev => (prev === part ? prev : part));
    document.documentElement.dataset.sceneHover = part ?? "";
  }, []);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.sceneHover;
    },
    []
  );

  const pick = useCallback(
    (part: RoomPart) => {
      switch (part) {
        case "wall": {
          const next = nextOf(WALLS, wall);
          setWall(next);
          setAnnounce(`Wall finish: ${next.name}`);
          break;
        }
        case "floor": {
          const next = nextOf(FLOORS, floor);
          setFloor(next);
          setAnnounce(`Floor: ${next.name}`);
          break;
        }
        case "sofa": {
          const next = nextOf(FABRICS, fabric);
          setFabric(next);
          setAnnounce(`Sofa fabric: ${next.name}`);
          break;
        }
        case "lamp": {
          const order: MoodId[] = ["morning", "golden", "evening"];
          const next = order[(order.indexOf(mood) + 1) % order.length];
          setMood(next);
          setAnnounce(`Lighting: ${MOODS[next].label}`);
          break;
        }
      }
      setInteracted(true);
    },
    [wall, floor, fabric, mood]
  );

  const reset = () => {
    setWall(DEFAULT_CONFIG.wall);
    setFloor(DEFAULT_CONFIG.floor);
    setFabric(DEFAULT_CONFIG.fabric);
    setMood("golden");
    setAnnounce("Palette reset");
  };

  const surprise = () => {
    const rand = <T,>(list: readonly T[], current: T): T => {
      let next = list[Math.floor(Math.random() * list.length)];
      if (list.length > 1) while (next === current) next = list[Math.floor(Math.random() * list.length)];
      return next;
    };
    setWall(w => rand(WALLS, w));
    setFloor(f => rand(FLOORS, f));
    setFabric(f => rand(FABRICS, f));
    setMood(m => rand(["morning", "golden", "evening"] as MoodId[], m));
    setInteracted(true);
    setAnnounce("Random palette applied");
  };

  const showScene = webgl && !failed;

  return (
    <section
      id="compose"
      ref={sectionRef}
      className="on-dark bg-grain-ink-deep relative py-20 text-concrete sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Compose a room"
          aside="Live 3D · 4 variables"
          title={
            <>
              Build the room.
              <br />
              <span className="text-signal">Keep the palette.</span>
            </>
          }
        />
        <Reveal className="mt-8 max-w-[40rem] md:mt-10">
          <p className="lede text-ash">
            Drag to rotate. Tap the wall, floor, sofa or lamp, or use the swatches. When it feels right, send the palette
            to us and we will take it from there.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* Canvas */}
          <div className="relative lg:col-span-8">
            <div
              data-cursor="scene"
              className="relative h-[min(70svh,600px)] min-h-[380px] w-full overflow-hidden border-[1.5px] border-concrete/60 bg-[radial-gradient(ellipse_at_50%_35%,#3a3936_0%,#1c1c1b_72%)] sm:h-[min(72svh,640px)] lg:h-full lg:min-h-[680px]"
              style={{ touchAction: "pan-y" }}>
              {showScene ? (
                <SceneBoundary fallback={null} onError={() => setFailed(true)}>
                  <SceneCanvas
                    quality={quality}
                    fov={30}
                    position={[7.8, 6.4, 10.8]}
                    active={inView}
                    label="Interactive 3D room configurator. Drag horizontally to rotate. Use the controls to change finishes.">
                    <ConfiguratorScene
                      wall={wall}
                      floor={floor}
                      fabric={fabric}
                      mood={mood}
                      quality={quality}
                      reducedMotion={reduced}
                      hovered={hovered}
                      onHover={handleHover}
                      onPick={pick}
                      onInteract={() => setInteracted(true)}
                    />
                  </SceneCanvas>
                </SceneBoundary>
              ) : (
                <div className="absolute inset-0">
                  <img src={IMAGES.heroPoster} alt="" className="h-full w-full object-cover opacity-60" />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink-deep via-ink-deep/60 to-transparent p-6">
                    <p className="label max-w-sm">
                      Your device can't run the live 3D preview. Choose a palette with the swatches and we'll render it for
                      you.
                    </p>
                  </div>
                </div>
              )}

              {/* HUD */}
              <span className="reg left-3 top-3 text-concrete/70" aria-hidden />
              <span className="reg right-3 top-3 text-concrete/70" aria-hidden />
              <span className="reg bottom-3 left-3 text-concrete/70" aria-hidden />
              <span className="reg bottom-3 right-3 text-concrete/70" aria-hidden />

              <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 sm:left-6 sm:top-6">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full bg-signal opacity-75 [animation:pulse-ring_1.6s_ease-out_infinite]" />
                  <span className="relative inline-flex h-2.5 w-2.5 bg-signal" />
                </span>
                <span className="label">Live 3D</span>
              </div>

              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
                <p
                  className={cn(
                    "label bg-ink-deep/85 px-3 py-2 transition-opacity duration-500",
                    interacted && !hovered ? "opacity-0" : "opacity-100"
                  )}>
                  {hovered ? (
                    <>
                      <span className="text-signal">{PART_LABEL[hovered]}</span> — click to change
                    </>
                  ) : (
                    "Drag ↔ to rotate · tap objects"
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <SwatchGroup
              title="Wall"
              index="01"
              items={WALLS}
              value={wall}
              onChange={w => {
                setWall(w);
                setAnnounce(`Wall finish: ${w.name}`);
              }}
              style={w => swatchStyle(w.color, w.finish === "concrete" ? "var(--noise-light)" : undefined)}
            />
            <SwatchGroup
              title="Floor"
              index="02"
              items={FLOORS}
              value={floor}
              onChange={f => {
                setFloor(f);
                setAnnounce(`Floor: ${f.name}`);
              }}
              style={f => swatchStyle(f.color, FLOOR_PATTERN[f.kind])}
            />
            <SwatchGroup
              title="Sofa"
              index="03"
              items={FABRICS}
              value={fabric}
              onChange={f => {
                setFabric(f);
                setAnnounce(`Sofa fabric: ${f.name}`);
              }}
              style={f => swatchStyle(f.color, FABRIC_PATTERN)}
            />
            <div className="border-t border-concrete/25 pt-4">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <p className="label flex items-center gap-2">
                  <span className="text-signal">04</span> Light
                </p>
                <p className="label text-ash">{MOODS[mood].label}</p>
              </div>
              <MoodSwitch variant="panel" value={mood} onChange={m => setMood(m)} className="w-full [&>button]:flex-1" />
            </div>

            {/* Summary */}
            <div className="relative border-[1.5px] border-concrete bg-ink p-5 shadow-[6px_6px_0_0_#ff5a1f]">
              <p className="label text-ash">Your palette</p>
              <ul className="mt-3 divide-y divide-concrete/15">
                {[
                  ["Wall", wall.name],
                  ["Floor", floor.name],
                  ["Sofa", fabric.name],
                  ["Light", MOODS[mood].label],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="label text-ash">{k}</span>
                    <span className="text-right text-[0.98rem] font-medium">{v}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <button type="button" onClick={surprise} className="btn !px-3">
                  <Dices className="h-4 w-4" aria-hidden /> Surprise me
                </button>
                <button type="button" onClick={reset} className="btn !px-3">
                  <RotateCcw className="h-4 w-4" aria-hidden /> Reset
                </button>
              </div>
              <button type="button" onClick={() => onSendPalette(summary)} className="btn btn-signal mt-4 w-full">
                Send this palette <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </div>
    </section>
  );
}
