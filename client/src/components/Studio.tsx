import { IMAGES, site } from "@/config/site";
import { STATS } from "@/data/content";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { animate, motion, useInView, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "./Reveal";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.22em] inline-block">
      {word}
    </motion.span>
  );
}

/** Words light up one by one as the statement scrolls through the viewport. */
function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => {
        const start = (i / words.length) * 0.85;
        const end = start + 0.18;
        return reduced ? (
          <span key={i} className="mr-[0.22em] inline-block" aria-hidden>
            {word}
          </span>
        ) : (
          <span key={i} aria-hidden>
            <Word word={word} progress={scrollYProgress} range={[start, end]} />
          </span>
        );
      })}
    </p>
  );
}

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: v => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);
  return (
    <span ref={ref} aria-label={`${value}${suffix}`} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

const PRINCIPLES = [
  {
    code: "A",
    title: "Light first",
    copy: "We map where the sun falls before we choose a single object. Plans, windows and finishes follow the light.",
  },
  {
    code: "B",
    title: "Honest materials",
    copy: "Concrete, oak, stone, steel and wool, left visible. Fewer surfaces, chosen better, aging well.",
  },
  {
    code: "C",
    title: "One idea per room",
    copy: "Every room gets a single strong decision and the discipline to leave everything else quiet.",
  },
];

export function Studio() {
  const figureRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: figureRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  return (
    <section id="studio" className="bg-grain-light relative py-20 sm:py-28 lg:py-40">
      <div className="wrap">
        <div className="hair-t flex items-center justify-between gap-4 pt-3">
          <p className="label flex items-center gap-3">
            <span className="bg-signal px-2 py-1 font-bold text-ink-deep">01</span>
            Studio philosophy
          </p>
          <p className="label">Est. {site.founded}</p>
        </div>

        <div className="mt-10 grid gap-x-8 gap-y-14 md:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="sr-only">We do not decorate rooms. We decide what stays, then make it beautiful.</h2>
            <ScrollWords
              text="We don't decorate rooms. We decide what stays, then make it beautiful."
              className="display-md !text-[clamp(2rem,5.4vw,5.2rem)] !leading-[0.95]"
            />
            <Reveal className="mt-10 grid gap-6 md:ml-[22%] md:mt-14 md:max-w-[38rem]">
              <p className="lede">
                Sienna Atelier began in {site.founded} with one apartment and one rule: start with the light. Today we
                are a team of interior designers and architects who approach homes, hotels and workplaces the same way
                — structure first, then light, then material, then objects.
              </p>
              <p className="text-[0.98rem] text-stone">
                We work with a small number of clients at a time, so the person who draws your room is the person who
                visits your site.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:row-span-1">
            <Reveal>
              <figure ref={figureRef}>
                <div className="relative aspect-[3/4] overflow-hidden border-[1.5px] border-ink-deep bg-concrete-deep">
                  <motion.img
                    src={IMAGES.materials}
                    alt="Samples of travertine, oak, steel, linen and an orange swatch arranged on a concrete table"
                    loading="lazy"
                    decoding="async"
                    style={{ y: imageY }}
                    className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover"
                  />
                  <span className="reg left-2 top-2 text-concrete" aria-hidden />
                  <span className="reg bottom-2 right-2 text-concrete" aria-hidden />
                </div>
                <figcaption className="label mt-3 flex justify-between gap-4">
                  <span>Fig. 01 — Material library</span>
                  <span className="text-stone">Held in studio first</span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        {/* Key figures */}
        <dl className="mt-20 grid grid-cols-2 border-y-[1.5px] border-ink-deep md:mt-28 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 0.08}
              className={`px-4 py-8 sm:px-6 md:py-12 ${i % 2 === 1 ? "border-l border-ink/30" : ""} ${i > 1 ? "border-t border-ink/30 md:border-t-0" : ""} md:border-l ${i === 0 ? "md:border-l-0" : ""}`}>
              <dd className="display-lg !text-[clamp(3rem,8vw,7rem)] !leading-[0.85]">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
              <dt className="label mt-4 max-w-[12rem] text-stone">{stat.label}</dt>
            </Reveal>
          ))}
        </dl>

        {/* Principles + pull quote */}
        <div className="mt-20 grid gap-12 md:mt-28 lg:grid-cols-12 lg:gap-x-10">
          <ol className="grid gap-px bg-ink/25 lg:col-span-7">
            {PRINCIPLES.map((p, i) => (
              <li key={p.code} className="bg-concrete">
                <Reveal delay={i * 0.08} className="grid grid-cols-[3rem_1fr] gap-4 py-7 sm:grid-cols-[4.5rem_1fr] sm:py-9">
                  <span className="display-sm text-signal !text-[clamp(2rem,4vw,3.2rem)] [-webkit-text-stroke:1.5px_#1c1c1b] [color:transparent]">
                    {p.code}
                  </span>
                  <div>
                    <h3 className="display-sm uppercase">{p.title}</h3>
                    <p className="mt-3 max-w-[32rem] text-stone">{p.copy}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal className="lg:col-span-5 lg:-mr-6 lg:mt-20 xl:-mr-14" delay={0.1}>
            <blockquote className="on-dark bg-grain-ink-deep relative border-[1.5px] border-ink-deep p-7 text-concrete shadow-[10px_10px_0_0_#ff5a1f] sm:p-10">
              <span className="reg left-3 top-3" aria-hidden />
              <span className="reg bottom-3 right-3" aria-hidden />
              <p className="display-sm !text-[clamp(1.6rem,3.2vw,2.8rem)] !leading-[0.98] uppercase">
                “A room is finished when there is nothing left to remove.”
              </p>
              <footer className="label mt-6 text-ash">— The studio principle, painted above the door</footer>
            </blockquote>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
