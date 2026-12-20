import { useEffect, useState, useSyncExternalStore } from "react";

/** Subscribe to a CSS media query without tearing during hydration/resizes. */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    onChange => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Phones and small tablets: smaller 3D budget, no custom cursor, touch-first controls. */
export function useIsCompact(): boolean {
  return useMediaQuery("(max-width: 1023px)");
}

export function useIsPhone(): boolean {
  return useMediaQuery("(max-width: 639px)");
}

/** True only for mouse/trackpad devices that can hover. */
export function useFinePointer(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

/** Debounced window width, for layout math that CSS cannot express. */
export function useWindowWidth(): number {
  const [width, setWidth] = useState(() => (typeof window === "undefined" ? 1280 : window.innerWidth));
  useEffect(() => {
    let id = 0;
    const onResize = () => {
      window.clearTimeout(id);
      id = window.setTimeout(() => setWidth(window.innerWidth), 80);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(id);
    };
  }, []);
  return width;
}
