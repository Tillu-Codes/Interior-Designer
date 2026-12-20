import { HeroScene } from "@/three/HeroScene";
import { SceneBoundary, SceneCanvas, pickQuality } from "@/three/SceneCanvas";
import { MOOD_ORDER, type MoodId } from "@/three/presets";
import { IMAGES, site } from "@/config/site";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { detectWebGL } from "@/lib/webgl";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MoodSwitch } from "./MoodSwitch";

const CHAPTERS = [
  { id: "intro", label: "Entrance", at: 0 },
  { id: "light", label: "Light", at: 0.25 },
  { id: "texture", label: "Texture", at: 0.5 },
  { id: "proportion", label: "Proportion", at: 0.75 },
  { id: "stillness", label: "Stillness", at: 1 },
] as const;

function chapterAt(p: number) {
  if (p < 0.12) return 0;
  if (p < 0.38) return 1;
  if (p < 0.63) return 2;
  if (p < 0.88) return 3;
  return 4;
}

function ChapterBlock({
  progress,
  range,
  children,
  className = "",
}: {
  progress: MotionValue<number>;
  range: [number, number];
  children: ReactNode;
  className?: string;
}) {
  const [a, b] = range;
  const fade = 0.035;
  const opacity = useTransform(progress, [a - fade, a, b, b + fade], [0, 1, 1, 0]);
  const y = useTransform(progress, [a - fade, a, b, b + fade], [28, 0, 0, -28]);
  const pointerEvents = useTransform(opacity, v => (v > 0.45 ? "auto" : "none"));
  const visibility = useTransform(opacity, v => (v < 0.01 ? "hidden" : "visible"));
  return (
    <motion.div style={{ opacity, y, pointerEvents, visibility }} className={`absolute inset-x-0 bottom-0 ${className}`}>
      {children}
    </motion.div>
  );
}

interface HeroProps {
  onJump: (id: string) => void;
}

export function Hero({ onJump }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const inView = useInView(sectionRef, { margin: "300px 0px 300px 0px" });
  const webgl = useMemo(() => detectWebGL(), []);
  const quality = useMemo(() => pickQuality(), []);

  const [mood, setMood] = useState<MoodId>("golden");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [lampHover, setLampHover] = useState(false);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", v => {
    const next = chapterAt(v);
    setChapter(prev => (prev === next ? prev : next));
  });

  // Poster drifts while the scene loads or when WebGL is unavailable.
  const posterScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.22]);
  const posterY = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const railFill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // The scene reports hover over the lamp through a data attribute (read by the cursor too).
  useEffect(() => {
    const observer = new MutationObserver(() => setLampHover(document.documentElement.dataset.sceneHover === "lamp"));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scene-hover"] });
    return () => {
      observer.disconnect();
      delete document.documentElement.dataset.sceneHover;
    };
  }, []);

  const toggleLamp = useCallback(() => {
    setMood(prev => (prev === "evening" ? "morning" : "evening"));
  }, []);

  const jumpToChapter = (index: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    scrollTo(el.offsetTop + total * CHAPTERS[index].at);
  };

  const showScene = webgl && !failed;

  return (
    <section
      id="top"
      ref={sectionRef}
      data-mood={mood}
      aria-label="Introduction: a scroll-driven 3D walk through a room"
      className="hero-root relative h-[480svh] sm:h-[520svh]"
      style={{ height: undefined }}>
      <div className="sticky top-0 h-[100svh] min-h-[560px] w-full overflow-hidden">
        {/* Photographic poster: loading state, reduced-capability fallback */}
        <motion.img
          src={IMAGES.heroPoster}
          alt={showScene ? "" : "A concrete living room with a low sofa, an orange lounge chair and an arched window"}
          aria-hidden={showScene}
          decoding="async"
          fetchPriority="high"
          style={{ scale: posterScale, y: posterY }}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
          // eslint-disable-next-line react/forbid-dom-props
          {...(showScene && ready ? { animate: { opacity: 0 } } : { animate: { opacity: 0.9 } })}
        />

        {/* 3D scene */}
        {showScene && (
          <div className="absolute inset-0" aria-hidden={false}>
            <SceneBoundary fallback={null} onError={() => setFailed(true)}>
              <SceneCanvas
                quality={quality}
                fov={30}
                position={[9.6, 6.6, 13.2]}
                active={inView}
                label="Interactive 3D room. Scroll to move the camera through the room."
                onContextLost={() => undefined}>
                <HeroScene
                  progress={scrollYProgress}
                  mood={mood}
                  quality={quality}
                  reducedMotion={reduced}
                  onLampPick={toggleLamp}
                  onReady={() => setReady(true)}
                />
              </SceneCanvas>
            </SceneBoundary>
          </div>
        )}

        {/* Legibility scrims follow the mood colours */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 hidden md:block"
          style={{ background: "linear-gradient(90deg, var(--hero-bg) 0%, color-mix(in srgb, var(--hero-bg) 70%, transparent) 26%, transparent 52%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[62%] md:hidden"
          style={{ background: "linear-gradient(0deg, var(--hero-bg) 0%, color-mix(in srgb, var(--hero-bg) 85%, transparent) 45%, transparent 100%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28"
          style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--hero-bg) 85%, transparent), transparent)" }}
        />

        {/* Architectural grid lines */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10" style={{ color: "var(--hero-line)" }}>
          <div className="wrap relative h-full">
            <div className="absolute inset-y-0 left-[var(--gutter,0)] w-px bg-current opacity-60" style={{ left: "clamp(16px,4vw,64px)" }} />
            <div className="absolute inset-y-0 hidden w-px bg-current opacity-40 md:block" style={{ left: "33.3%" }} />
            <div className="absolute inset-y-0 hidden w-px bg-current opacity-40 md:block" style={{ left: "66.6%" }} />
          </div>
        </div>

        {/* Overlay UI */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="wrap relative h-full">
            {/* top row: chapter counter + mood */}
            <div
              className="pointer-events-none absolute inset-x-[clamp(16px,4vw,64px)] flex items-start justify-between gap-3"
              style={{ top: "calc(var(--nav-h) + 14px)" }}>
              <div className="label" style={{ color: "var(--hero-muted)" }}>
                <span className="text-signal" style={{ color: "#ff5a1f" }}>
                  CH.0{chapter}
                </span>{" "}
                / 04 — <span style={{ color: "var(--hero-fg)" }}>{CHAPTERS[chapter].label}</span>
              </div>
              <div className="pointer-events-auto flex flex-col items-end gap-2">
                <MoodSwitch value={mood} onChange={setMood} />
                <p className="label hidden text-right sm:block" style={{ color: "var(--hero-muted)" }}>
                  {lampHover ? "Click: switch the light" : "Tip — click the arc lamp"}
                </p>
              </div>
            </div>

            {/* chapter text */}
            <div className="absolute inset-x-[clamp(16px,4vw,64px)] bottom-[clamp(20px,5vh,56px)] top-[calc(var(--nav-h)+90px)]">
              <ChapterBlock progress={scrollYProgress} range={[-0.02, 0.07]} className="max-w-[46rem]">
                <p className="label mb-4 flex items-center gap-3" style={{ color: "var(--hero-muted)" }}>
                  <span className="inline-block h-px w-8 bg-current" />
                  {site.name} — {site.descriptor}, est. {site.founded}
                </p>
                <h1
                  className="font-semibold uppercase"
                  style={{
                    fontSize: "clamp(2.6rem, 8.2vw, 8.4rem)",
                    lineHeight: 0.84,
                    letterSpacing: "-0.06em",
                  }}>
                  Rooms that
                  <br />
                  hold the
                  <br />
                  <span className="relative inline-block">
                    light<span className="text-signal">.</span>
                  </span>
                </h1>
                <p className="lede mt-5 max-w-[34rem]" style={{ color: "var(--hero-muted)" }}>
                  An interior design studio for homes, hotels and workspaces. Scroll to walk through a room built from
                  raw concrete, oak and one orange chair.
                </p>
                <div className="mt-6 flex flex-wrap gap-4 sm:mt-8">
                  <button type="button" className="btn btn-signal" onClick={() => onJump("contact")}>
                    Start a project
                  </button>
                  <button type="button" className="btn" style={{ background: "transparent", color: "var(--hero-fg)", borderColor: "var(--hero-fg)", boxShadow: "5px 5px 0 0 var(--hero-fg)" }} onClick={() => onJump("compose")}>
                    Compose a room
                  </button>
                </div>
              </ChapterBlock>

              <ChapterBlock progress={scrollYProgress} range={[0.14, 0.36]} className="max-w-[34rem]">
                <ChapterCopy
                  no="01"
                  title="Light"
                  headline="Every plan begins where the sun lands."
                  copy="We study how daylight crosses a room hour by hour, then place walls, windows and furniture to catch it."
                />
              </ChapterBlock>
              <ChapterBlock progress={scrollYProgress} range={[0.4, 0.62]} className="max-w-[34rem]">
                <ChapterCopy
                  no="02"
                  title="Texture"
                  headline="Raw surfaces. Nothing hidden."
                  copy="Board-formed concrete, wool bouclé, travertine. Materials chosen to be touched, and to age well."
                />
              </ChapterBlock>
              <ChapterBlock progress={scrollYProgress} range={[0.65, 0.88]} className="max-w-[34rem]">
                <ChapterCopy
                  no="03"
                  title="Proportion"
                  headline="Measured by how it feels at 7 a.m."
                  copy="A circle on a square floor, a low sofa under a tall wall. Proportion is what makes a room calm."
                />
              </ChapterBlock>
              <ChapterBlock progress={scrollYProgress} range={[0.91, 1.02]} className="max-w-[40rem]">
                <ChapterCopy
                  no="04"
                  title="Stillness"
                  headline="Now let's design yours."
                  copy="Tell us about the room. We reply within two working days with a first idea and a fixed-fee proposal."
                  large
                />
                <div className="mt-6 flex flex-wrap gap-4">
                  <button type="button" className="btn btn-signal" onClick={() => onJump("contact")}>
                    Book a consultation
                  </button>
                  <button type="button" className="btn" style={{ background: "transparent", color: "var(--hero-fg)", borderColor: "var(--hero-fg)", boxShadow: "5px 5px 0 0 var(--hero-fg)" }} onClick={() => onJump("compose")}>
                    Compose a room
                  </button>
                </div>
              </ChapterBlock>
            </div>

            {/* chapter rail (md+) */}
            <nav
              aria-label="Story chapters"
              className="pointer-events-auto absolute right-[clamp(16px,4vw,64px)] top-1/2 hidden -translate-y-1/2 md:block">
              <div className="relative flex flex-col items-end gap-1">
                <div className="absolute right-[5px] top-2 bottom-2 w-px" style={{ background: "var(--hero-line)" }}>
                  <motion.div className="w-full bg-[#ff5a1f]" style={{ height: railFill }} />
                </div>
                {CHAPTERS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => jumpToChapter(i)}
                    aria-label={`Go to chapter ${i}: ${c.label}`}
                    aria-current={chapter === i}
                    className="group relative flex min-h-[36px] items-center gap-3 pr-5">
                    <span
                      className="label opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{ color: "var(--hero-fg)" }}>
                      {c.label}
                    </span>
                    <span
                      className="absolute right-0 block h-[11px] w-[11px] border transition-all"
                      style={{
                        borderColor: chapter === i ? "#ff5a1f" : "var(--hero-fg)",
                        background: chapter >= i ? "#ff5a1f" : "var(--hero-bg)",
                        transform: chapter === i ? "scale(1.35)" : "scale(1)",
                      }}
                    />
                  </button>
                ))}
              </div>
            </nav>

            {/* scroll cue */}
            <motion.div
              style={{ opacity: cueOpacity }}
              aria-hidden
              className="pointer-events-none absolute bottom-[clamp(20px,5vh,56px)] right-[clamp(16px,4vw,64px)] hidden items-end gap-3 md:flex">
              <span className="label [writing-mode:vertical-rl]" style={{ color: "var(--hero-muted)" }}>
                Scroll to walk through
              </span>
              <span className="relative block h-16 w-px overflow-hidden" style={{ background: "var(--hero-line)" }}>
                <span className="absolute inset-x-0 top-0 block h-1/2 bg-[#ff5a1f] [animation:scroll-cue_1.8s_ease-in-out_infinite]" />
              </span>
            </motion.div>
            <motion.div
              style={{ opacity: cueOpacity }}
              aria-hidden
              className="label pointer-events-none absolute right-[clamp(16px,4vw,64px)] flex items-center gap-2 md:hidden"
              {...{ }}
            >
              <span className="sr-only">Scroll down</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChapterCopy({
  no,
  title,
  headline,
  copy,
  large = false,
}: {
  no: string;
  title: string;
  headline: string;
  copy: string;
  large?: boolean;
}) {
  return (
    <div>
      <p className="label mb-4 flex items-center gap-3" style={{ color: "var(--hero-muted)" }}>
        <span className="bg-signal px-2 py-1 font-bold text-ink-deep" style={{ background: "#ff5a1f", color: "#1c1c1b" }}>
          {no}
        </span>
        {title}
      </p>
      <h2
        className="font-semibold uppercase"
        style={{
          fontSize: large ? "clamp(2.4rem, 7vw, 6.6rem)" : "clamp(2rem, 4.8vw, 4.6rem)",
          lineHeight: 0.9,
          letterSpacing: "-0.05em",
        }}>
        {headline}
      </h2>
      <p className="lede mt-4 max-w-[30rem]" style={{ color: "var(--hero-muted)" }}>
        {copy}
      </p>
    </div>
  );
}

export { MOOD_ORDER, ArrowDownRight };
