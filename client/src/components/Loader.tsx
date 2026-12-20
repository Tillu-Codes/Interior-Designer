import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./Brand";

const SEEN_KEY = "sienna-intro-seen";

interface LoaderProps {
  onDone: () => void;
}

/**
 * Short, once-per-session intro. Counts to 100 while fonts settle, then lifts like a shutter.
 * Skipped for reduced-motion visitors and repeat visits in the same tab.
 */
export function Loader({ onDone }: LoaderProps) {
  const reduced = usePrefersReducedMotion();
  const { lock, unlock } = useSmoothScroll();
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN_KEY);
    } catch {
      return true;
    }
  });
  const [count, setCount] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    if (reduced || !visible) {
      setVisible(false);
      if (!done.current) {
        done.current = true;
        onDone();
      }
      return;
    }
    lock();
    const start = performance.now();
    const duration = 1500;
    let frame = 0;
    let fontsReady = false;
    document.fonts?.ready.then(() => (fontsReady = true)).catch(() => (fontsReady = true));
    if (!document.fonts) fontsReady = true;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      // hold at 96 until fonts are ready (but never longer than 3s overall)
      const cap = fontsReady || now - start > 3000 ? 100 : 96;
      setCount(Math.min(cap, Math.round(eased * 100)));
      if (t >= 1 && (fontsReady || now - start > 3000)) {
        setCount(100);
        window.setTimeout(() => {
          setVisible(false);
          try {
            sessionStorage.setItem(SEEN_KEY, "1");
          } catch {
            /* storage unavailable */
          }
        }, 220);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        unlock();
        if (!done.current) {
          done.current = true;
          onDone();
        }
      }}>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          aria-label="Loading"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          className="on-dark bg-grain-ink-deep fixed inset-0 z-[100] flex flex-col justify-between p-5 text-concrete sm:p-8">
          <div className="flex items-start justify-between">
            <Wordmark tone="light" />
            <p className="label text-right opacity-70">
              Building the room
              <br />
              Raw concrete · Oak · Light
            </p>
          </div>
          <div className="flex items-end justify-between gap-6">
            <p className="label max-w-[14rem] opacity-70">Interior design for homes, hotels and workspaces.</p>
            <div className="flex items-baseline gap-2 leading-none">
              <span className="font-semibold tabular-nums tracking-[-0.06em] text-[clamp(5rem,22vw,16rem)]">
                {String(count).padStart(3, "0")}
              </span>
              <span className="label text-signal">%</span>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[6px] bg-concrete/10">
            <div className="h-full origin-left bg-signal" style={{ transform: `scaleX(${count / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
