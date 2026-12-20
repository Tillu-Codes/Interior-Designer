import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/** Fade-and-rise on first view. Skips motion for visitors who prefer reduced motion. */
export function Reveal({ children, delay = 0, y = 36, className }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

interface SectionHeadProps {
  index: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
}

/** Shared section opener: hairline rule, index + label, oversized title. */
export function SectionHead({ index, label, title, aside, className, titleClassName }: SectionHeadProps) {
  return (
    <header className={cn("relative", className)}>
      <div className="hair-t flex items-center justify-between gap-4 pt-3">
        <p className="label flex items-center gap-3">
          <span className="bg-signal px-2 py-1 font-bold text-ink-deep">{index}</span>
          {label}
        </p>
        {aside ? <div className="label text-right">{aside}</div> : null}
      </div>
      <Reveal>
        <h2 className={cn("display-lg mt-8 md:mt-12", titleClassName)}>{title}</h2>
      </Reveal>
    </header>
  );
}
