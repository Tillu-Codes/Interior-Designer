import { PROCESS } from "@/data/content";
import { cn } from "@/lib/utils";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SectionHead } from "./Reveal";

function Step({
  step,
  index,
  active,
  onEnter,
}: {
  step: (typeof PROCESS)[number];
  index: number;
  active: boolean;
  onEnter: (index: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inMiddle = useInView(ref, { margin: "-42% 0px -42% 0px" });
  useEffect(() => {
    if (inMiddle) onEnter(index);
  }, [inMiddle, index, onEnter]);

  return (
    <li
      ref={ref}
      className={cn(
        "relative grid grid-cols-[3.2rem_1fr] gap-x-5 pb-14 transition-opacity duration-500 last:pb-0 sm:grid-cols-[4.5rem_1fr] sm:gap-x-8 md:pb-24",
        active ? "opacity-100" : "opacity-45"
      )}
      aria-current={active ? "step" : undefined}>
      <span
        className={cn(
          "label relative z-10 flex h-[3.2rem] w-[3.2rem] items-center justify-center border-[1.5px] border-ink-deep font-bold transition-colors duration-500 sm:h-[4.5rem] sm:w-[4.5rem] sm:text-base",
          active ? "bg-signal text-ink-deep" : "bg-concrete text-ink-deep"
        )}>
        {step.index}
      </span>
      <div className="pt-1 sm:pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="display-md !text-[clamp(1.9rem,4vw,3.6rem)] uppercase">{step.title}</h3>
          <p className="label text-stone">{step.weeks}</p>
        </div>
        <p className="mt-4 max-w-[34rem] text-[1.02rem] text-ink/90">{step.copy}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {step.outputs.map(o => (
            <li key={o} className="label border border-ink/50 px-2.5 py-1.5">
              {o}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 62%", "end 58%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const current = PROCESS[active];

  return (
    <section id="process" className="bg-grain-deep relative py-20 sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Process"
          aside="Five steps · one team"
          title={
            <>
              How a project
              <br />
              unfolds<span className="text-signal">.</span>
            </>
          }
        />

        <div className="mt-12 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Sticky readout (desktop) */}
          <div className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-[calc(var(--nav-h)+2.5rem)]">
              <p className="label text-stone">Now showing</p>
              <p
                className="mt-4 text-[clamp(7rem,15vw,14rem)] font-semibold leading-[0.8] tracking-[-0.08em] tabular-nums"
                aria-hidden>
                {current.index}
              </p>
              <p className="display-sm mt-6 uppercase">{current.title}</p>
              <p className="label mt-2 text-stone">{current.weeks}</p>
              <div className="mt-8 h-[3px] w-full bg-ink/20">
                <div
                  className="h-full bg-signal transition-[width] duration-500 ease-out"
                  style={{ width: `${((active + 1) / PROCESS.length) * 100}%` }}
                />
              </div>
              <p className="label mt-3 text-stone">
                Step {active + 1} of {PROCESS.length}
              </p>
            </div>
          </div>

          <div className="relative lg:col-span-8">
            {/* line */}
            <div
              aria-hidden
              className="absolute bottom-0 left-[1.6rem] top-4 w-[2px] bg-ink/20 sm:left-[2.25rem]"
              style={{ transform: "translateX(-1px)" }}>
              <motion.div className="w-full origin-top bg-signal" style={{ height: fill }} />
            </div>
            <ol ref={listRef} className="relative">
              {PROCESS.map((step, i) => (
                <Step key={step.index} step={step} index={i} active={active === i} onEnter={setActive} />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
