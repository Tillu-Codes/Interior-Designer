import { PROJECTS, PROJECT_FILTERS, type Project, type ProjectFilter } from "@/data/projects";
import { useFinePointer, usePrefersReducedMotion, useWindowWidth } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Lightbox } from "./Lightbox";
import { Reveal, SectionHead } from "./Reveal";

function ProjectCard({ project, onOpen, tiltEnabled }: { project: Project; onOpen: () => void; tiltEnabled: boolean }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 220, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 220, damping: 22 });
  const gx = useTransform(mx, v => v * 100);
  const gy = useTransform(my, v => v * 100);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.34), transparent 55%)`;
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (!tiltEnabled || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
    setHover(false);
  };

  return (
    <article>
      <motion.button
        ref={ref}
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerEnter={e => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={onLeave}
        aria-label={`Open project ${project.title}, ${project.category}, ${project.year}`}
        data-cursor="View"
        style={tiltEnabled ? { rotateX, rotateY, transformPerspective: 1000, transformStyle: "preserve-3d" } : undefined}
        whileTap={{ scale: 0.985 }}
        className="group block w-full text-left will-change-transform">
        <span
          className="relative block overflow-hidden border-[1.5px] border-ink-deep bg-concrete-deep shadow-[6px_6px_0_0_#1c1c1b] transition-shadow duration-300 group-hover:shadow-[10px_10px_0_0_#ff5a1f]"
          style={{ aspectRatio: project.ratio }}>
          <img
            src={project.image}
            alt={project.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
          />
          <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: glare, opacity: hover ? 1 : 0 }} />
          <span className="label absolute left-0 top-0 bg-signal px-2.5 py-1.5 font-bold text-ink-deep">{project.code}</span>
          <span className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center bg-ink-deep text-concrete transition-colors group-hover:bg-signal group-hover:text-ink-deep">
            <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" aria-hidden />
          </span>
        </span>
        <span className="mt-5 flex items-start justify-between gap-4">
          <span className="display-sm !text-[clamp(1.35rem,2.2vw,1.9rem)] uppercase">{project.title}</span>
          <span className="label pt-1">{project.year}</span>
        </span>
        <span className="label mt-2 block text-stone">
          {project.category} — {project.typology} · {project.area}
        </span>
      </motion.button>
    </article>
  );
}

export function Portfolio({ onStartLike }: { onStartLike: (project: Project) => void }) {
  const [filter, setFilter] = useState<ProjectFilter>("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const width = useWindowWidth();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();

  const filtered = useMemo(
    () => (filter === "All" ? PROJECTS : PROJECTS.filter(p => p.category === filter)),
    [filter]
  );
  const counts = useMemo(() => {
    const map: Record<string, number> = { All: PROJECTS.length };
    PROJECTS.forEach(p => (map[p.category] = (map[p.category] ?? 0) + 1));
    return map;
  }, []);

  const cols = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
  const columns = useMemo(() => {
    const buckets: Array<Array<{ project: Project; index: number }>> = Array.from({ length: cols }, () => []);
    filtered.forEach((project, index) => buckets[index % cols].push({ project, index }));
    return buckets;
  }, [filtered, cols]);

  const offsets = cols === 3 ? ["lg:mt-0", "lg:mt-28", "lg:mt-12"] : cols === 2 ? ["", "sm:mt-20"] : [""];

  return (
    <section id="work" className="bg-grain-light relative py-20 sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="03"
          label="Selected work"
          aside={`(${String(filtered.length).padStart(2, "0")}) projects`}
          title={
            <>
              Spatial
              <br />
              experiments<span className="text-signal">.</span>
            </>
          }
        />

        <Reveal className="mt-8 flex flex-col gap-6 md:mt-12 md:flex-row md:items-end md:justify-between">
          <p className="lede max-w-[34rem] text-stone">
            Eight rooms, three typologies. Open any project for materials, scope and the thinking behind it.
          </p>
          <div role="radiogroup" aria-label="Filter projects by type" className="flex flex-wrap border-[1.5px] border-ink-deep">
            {PROJECT_FILTERS.map((f, i) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "label flex min-h-[48px] flex-1 items-center justify-center gap-2 px-4 py-2 transition-colors sm:flex-none",
                    i > 0 && "border-l border-ink-deep/40",
                    active ? "bg-ink-deep text-concrete" : "hover:bg-signal"
                  )}>
                  {f}
                  <span className={cn("text-[0.62rem]", active ? "text-signal" : "text-stone")}>{counts[f] ?? 0}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${filter}-${cols}`}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 grid items-start gap-x-8 gap-y-14 md:mt-16"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {columns.map((column, c) => (
              <div key={c} className={cn("flex flex-col gap-y-14 md:gap-y-20", offsets[c])}>
                {column.map(({ project, index }) => (
                  <ProjectCard key={project.id} project={project} tiltEnabled={fine && !reduced} onOpen={() => setOpenIndex(index)} />
                ))}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <Lightbox
        projects={filtered}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onStartLike={project => {
          setOpenIndex(null);
          onStartLike(project);
        }}
      />
    </section>
  );
}
