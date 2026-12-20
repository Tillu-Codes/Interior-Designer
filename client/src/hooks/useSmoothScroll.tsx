import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "./useMedia";

type ScrollTarget = string | number | HTMLElement;

interface SmoothScrollApi {
  scrollTo: (target: ScrollTarget, options?: { offset?: number; immediate?: boolean }) => void;
  lock: () => void;
  unlock: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

const NAV_OFFSET = () => (window.innerWidth < 768 ? 56 : 64);

/**
 * Lenis-powered smooth scrolling. Falls back to native scrolling for visitors who
 * prefer reduced motion. All anchor navigation in the site goes through this API.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;
    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback<SmoothScrollApi["scrollTo"]>(
    (target, options) => {
      const offset = options?.offset ?? 0;
      let top: number | null = null;
      let element: HTMLElement | null = null;

      if (typeof target === "number") {
        top = target;
      } else if (typeof target === "string") {
        element = document.querySelector<HTMLElement>(target);
      } else {
        element = target;
      }
      if (element) {
        top = element.getBoundingClientRect().top + window.scrollY - NAV_OFFSET() + offset;
      }
      if (top === null) return;
      top = Math.max(0, top);

      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(top, { duration: 1.5, immediate: options?.immediate });
      } else {
        window.scrollTo({ top, behavior: reduced || options?.immediate ? "auto" : "smooth" });
      }
    },
    [reduced]
  );

  const lock = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.classList.add("scroll-locked");
  }, []);

  const unlock = useCallback(() => {
    document.documentElement.classList.remove("scroll-locked");
    lenisRef.current?.start();
  }, []);

  const api = useMemo(() => ({ scrollTo, lock, unlock }), [scrollTo, lock, unlock]);

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollApi {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside SmoothScrollProvider");
  return ctx;
}
