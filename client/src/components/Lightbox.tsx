import type { Project } from "@/data/projects";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface LightboxProps {
  projects: Project[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  onStartLike: (project: Project) => void;
}

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? 90 : -90, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -90 : 90, opacity: 0 }),
};

export function Lightbox({ projects, index, onIndexChange, onStartLike }: LightboxProps) {
  const open = index !== null;
  const { lock, unlock } = useSmoothScroll();
  const [dir, setDir] = useState(0);
  const lastIndex = useRef(0);
  const total = projects.length;
  const project = index !== null ? projects[index] : null;
  if (index !== null) lastIndex.current = index;

  const go = useCallback(
    (delta: number) => {
      if (index === null || total === 0) return;
      setDir(delta);
      onIndexChange((index + delta + total) % total);
    },
    [index, total, onIndexChange]
  );

  useEffect(() => {
    if (!open) return;
    lock();
    return () => unlock();
  }, [open, lock, unlock]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  // Warm the cache for the neighbouring photographs.
  useEffect(() => {
    if (index === null || total < 2) return;
    [1, -1].forEach(d => {
      const img = new Image();
      img.src = projects[(index + d + total) % total].image;
    });
  }, [index, projects, total]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -450) go(1);
    else if (info.offset.x > 70 || info.velocity.x > 450) go(-1);
  };

  return (
    <Dialog.Root open={open} onOpenChange={o => !o && onIndexChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[120] bg-ink-deep/95 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="on-dark fixed inset-0 z-[130] flex flex-col text-concrete outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 lg:flex-row"
          aria-describedby="lightbox-summary">
          {project && (
            <>
              {/* Image stage */}
              <div className="relative flex min-h-0 flex-[0_0_52%] flex-col lg:flex-1">
                <div className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-6">
                  <p className="label">
                    <span className="bg-signal px-2 py-1 font-bold text-ink-deep">{project.code}</span>
                    <span className="ml-3 hidden sm:inline">{project.category}</span>
                  </p>
                  <Dialog.Close
                    aria-label="Close project"
                    className="flex h-11 w-11 items-center justify-center border-[1.5px] border-concrete transition-colors hover:bg-signal hover:text-ink-deep">
                    <X className="h-5 w-5" aria-hidden />
                  </Dialog.Close>
                </div>

                <div className="relative min-h-0 flex-1 overflow-hidden px-4 sm:px-8">
                  <AnimatePresence initial={false} custom={dir} mode="popLayout">
                    <motion.div
                      key={project.id}
                      custom={dir}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.3}
                      onDragEnd={onDragEnd}
                      style={{ touchAction: "pan-y" }}
                      className="absolute inset-0 flex items-center justify-center px-4 sm:px-8">
                      <img
                        src={project.image}
                        alt={project.alt}
                        draggable={false}
                        className="max-h-full max-w-full select-none border-[1.5px] border-concrete/40 object-contain"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous project"
                    className="flex h-12 w-12 items-center justify-center border-[1.5px] border-concrete transition-colors hover:bg-signal hover:text-ink-deep">
                    <ArrowLeft className="h-5 w-5" aria-hidden />
                  </button>
                  <p className="label tabular-nums" aria-live="polite">
                    {String((index ?? 0) + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                    <span className="ml-3 hidden text-ash sm:inline">← → keys · swipe</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next project"
                    className="flex h-12 w-12 items-center justify-center border-[1.5px] border-concrete transition-colors hover:bg-signal hover:text-ink-deep">
                    <ArrowRight className="h-5 w-5" aria-hidden />
                  </button>
                </div>
              </div>

              {/* Details */}
              <div
                data-lenis-prevent
                className="bg-grain-ink min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-concrete/25 px-5 py-6 sm:px-8 lg:w-[27rem] lg:flex-none lg:border-l lg:border-t-0 xl:w-[30rem]">
                <Dialog.Title className="display-md !text-[clamp(2rem,4vw,3.4rem)] uppercase">{project.title}</Dialog.Title>
                <Dialog.Description id="lightbox-summary" className="mt-5 text-[1.02rem] leading-relaxed text-concrete/90">
                  {project.summary}
                </Dialog.Description>

                <dl className="mt-7 divide-y divide-concrete/15 border-y border-concrete/25">
                  {[
                    ["Category", project.category],
                    ["Typology", project.typology],
                    ["Year", String(project.year)],
                    ["Area", project.area],
                    ["Scope", project.scope],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 py-3">
                      <dt className="label text-ash">{k}</dt>
                      <dd className="text-[0.98rem]">{v}</dd>
                    </div>
                  ))}
                </dl>

                <p className="label mt-7 text-ash">Materials</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.materials.map(m => (
                    <li key={m} className="label border border-concrete/50 px-2.5 py-1.5">
                      {m}
                    </li>
                  ))}
                </ul>

                <button type="button" onClick={() => onStartLike(project)} className="btn btn-signal mt-8 w-full">
                  Start a project like this
                </button>

                <ul className="mt-8 hidden grid-cols-8 gap-1.5 lg:grid" aria-label="All projects">
                  {projects.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setDir(i > (index ?? 0) ? 1 : -1);
                          onIndexChange(i);
                        }}
                        aria-label={`Show ${p.title}`}
                        aria-current={i === index}
                        className={cn(
                          "relative block aspect-square w-full overflow-hidden border transition-opacity",
                          i === index ? "border-signal opacity-100" : "border-concrete/30 opacity-55 hover:opacity-100"
                        )}>
                        <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
