import { TESTIMONIALS } from "@/data/content";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { useInView } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SectionHead } from "./Reveal";

const AUTOPLAY_MS = 7000;

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "0px 0px -20% 0px" });
  const reduced = usePrefersReducedMotion();
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, align: "start", duration: 28 });
  const [selected, setSelected] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    const onDown = () => setDragging(true);
    const onUp = () => setDragging(false);
    onSelect();
    embla.on("select", onSelect).on("reInit", onSelect).on("pointerDown", onDown).on("pointerUp", onUp);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect).off("pointerDown", onDown).off("pointerUp", onUp);
    };
  }, [embla]);

  const paused = hovering || dragging || !inView;
  const next = useCallback(() => embla?.scrollNext(), [embla]);
  const prev = useCallback(() => embla?.scrollPrev(), [embla]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  return (
    <section ref={sectionRef} id="voices" className="relative overflow-hidden border-y-[1.5px] border-ink-deep bg-signal py-20 text-ink-deep sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="06"
          label="Voices"
          aside={`${String(selected + 1).padStart(2, "0")} / ${String(TESTIMONIALS.length).padStart(2, "0")}`}
          title={
            <>
              Said by
              <br />
              the people inside.
            </>
          }
        />

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
          data-cursor="Drag"
          className="mt-12 outline-offset-8 md:mt-20">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex touch-pan-y">
              {TESTIMONIALS.map((t, i) => (
                <figure
                  key={t.name}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${TESTIMONIALS.length}`}
                  aria-hidden={selected !== i}
                  className="min-w-0 flex-[0_0_100%] select-none pr-6 sm:pr-12 lg:flex-[0_0_82%]">
                  <blockquote className="relative">
                    <span
                      aria-hidden
                      className="absolute -left-1 -top-10 text-[7rem] font-semibold leading-none tracking-[-0.1em] opacity-90 sm:-top-14 sm:text-[10rem]">
                      “
                    </span>
                    <p className="display-sm relative !text-[clamp(1.6rem,3.7vw,3.5rem)] !leading-[1.04] !tracking-[-0.045em]">
                      {t.quote}
                    </p>
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center border-[1.5px] border-ink-deep bg-concrete font-bold">
                      {t.name
                        .split(" ")
                        .map(w => w[0])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span>
                      <span className="block font-semibold">{t.name}</span>
                      <span className="label block opacity-80">{t.detail}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 md:mt-14">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                role="tab"
                aria-selected={selected === i}
                aria-label={`Show testimonial ${i + 1}: ${t.name}`}
                onClick={() => embla?.scrollTo(i)}
                className="group flex h-11 items-center px-1">
                <span
                  className={cn(
                    "relative block h-[10px] overflow-hidden border-[1.5px] border-ink-deep transition-all duration-500",
                    selected === i ? "w-16 bg-concrete/60 sm:w-24" : "w-[10px] bg-transparent group-hover:bg-ink-deep/30"
                  )}>
                  {selected === i && !reduced && (
                    <span
                      key={`${selected}-${paused ? "p" : "r"}`}
                      onAnimationEnd={next}
                      className="absolute inset-0 origin-left bg-ink-deep [animation:testimonial-progress_7s_linear_forwards]"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                    />
                  )}
                  {selected === i && reduced && <span className="absolute inset-0 bg-ink-deep" />}
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="btn !min-h-[52px] !w-[52px] !px-0 bg-concrete">
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" onClick={next} aria-label="Next testimonial" className="btn !min-h-[52px] !w-[52px] !px-0 bg-concrete">
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
