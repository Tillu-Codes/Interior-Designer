import { useFinePointer, usePrefersReducedMotion } from "@/hooks/useMedia";
import { useEffect, useRef, useState } from "react";

const INTERACTIVE = "a[href], button:not(:disabled), [role='button'], label, select, input, textarea, summary";

interface CursorState {
  kind: "default" | "link" | "label";
  label: string;
}

const SCENE_LABELS: Record<string, string> = {
  wall: "Wall",
  floor: "Floor",
  sofa: "Fabric",
  lamp: "Light",
};

/**
 * Square, architectural cursor. Only mounts for mouse/trackpad users; touch devices
 * and reduced-motion visitors keep the native cursor.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CursorState>({ kind: "default", label: "" });
  const [visible, setVisible] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let frame = 0;
    let lastTarget: EventTarget | null = null;

    const resolve = (target: EventTarget | null): CursorState => {
      const sceneHover = document.documentElement.dataset.sceneHover;
      const el = target instanceof Element ? target : null;
      const labelled = el?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        const raw = labelled.dataset.cursor ?? "";
        if (raw === "scene" && sceneHover) {
          return { kind: "label", label: `Change ${SCENE_LABELS[sceneHover] ?? ""}`.trim() };
        }
        if (raw === "scene") return { kind: "label", label: "Drag" };
        if (raw === "hero" && sceneHover === "lamp") return { kind: "label", label: "Light" };
        if (raw && raw !== "hero") return { kind: "label", label: raw };
      }
      if (el?.closest(INTERACTIVE)) return { kind: "link", label: "" };
      return { kind: "default", label: "" };
    };

    const update = (target: EventTarget | null) => {
      const next = resolve(target);
      const prev = stateRef.current;
      if (next.kind !== prev.kind || next.label !== prev.label) setState(next);
    };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      lastTarget = e.target;
      setVisible(v => (v ? v : true));
      update(e.target);
    };
    const onOver = (e: MouseEvent) => update(e.target);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);
    const onScroll = () => update(lastTarget);

    const loop = () => {
      pos.rx += (pos.x - pos.rx) * 0.2;
      pos.ry += (pos.y - pos.ry) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isLabel = state.kind === "label";
  const isLink = state.kind === "link";

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200]" style={{ opacity: visible ? 1 : 0, transition: "opacity .2s" }}>
      <div ref={ring} className="absolute left-0 top-0 will-change-transform">
        <div
          className="flex items-center justify-center transition-[width,height,margin,background-color,border-color] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
          style={{
            width: isLabel ? 96 : isLink ? 52 : 32,
            height: isLabel ? 96 : isLink ? 52 : 32,
            marginLeft: isLabel ? -48 : isLink ? -26 : -16,
            marginTop: isLabel ? -48 : isLink ? -26 : -16,
            border: isLabel ? "1.5px solid #1c1c1b" : "1.5px solid #ff5a1f",
            background: isLabel ? "#ff5a1f" : isLink ? "rgba(255,90,31,0.14)" : "transparent",
          }}>
          {isLabel && (
            <span className="label px-1 text-center !text-[0.62rem] font-bold leading-tight text-ink-deep">{state.label}</span>
          )}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div
          className="-ml-[3px] -mt-[3px] h-[6px] w-[6px] bg-signal transition-opacity duration-200"
          style={{ opacity: isLabel ? 0 : 1 }}
        />
      </div>
    </div>
  );
}
