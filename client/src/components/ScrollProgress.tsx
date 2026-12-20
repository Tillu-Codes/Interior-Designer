import { motion, useScroll, useSpring } from "framer-motion";

/** Hairline progress bar fixed to the very top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-signal"
      style={{ scaleX }}
    />
  );
}
