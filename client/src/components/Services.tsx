import { SERVICES } from "@/data/content";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Reveal, SectionHead } from "./Reveal";

export function Services({ onJump }: { onJump: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(SERVICES[0].id);

  return (
    <section id="services" className="on-dark bg-grain-ink relative py-20 text-concrete sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="04"
          label="Services"
          aside="Four ways to work with us"
          title={
            <>
              What we
              <br />
              make<span className="text-signal">.</span>
            </>
          }
        />

        <ul className="mt-12 border-b border-concrete/25 md:mt-20">
          {SERVICES.map(service => {
            const isOpen = open === service.id;
            const panelId = `service-panel-${service.id}`;
            const buttonId = `service-button-${service.id}`;
            return (
              <li key={service.id} className="border-t border-concrete/25">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : service.id)}
                    className="group relative grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-6 text-left transition-colors hover:bg-concrete/[0.05] sm:grid-cols-[4rem_1fr_auto] md:py-9 lg:grid-cols-[6rem_minmax(0,1.3fr)_minmax(0,1fr)_auto]">
                    <span
                      className={cn(
                        "label self-start pt-2 transition-colors lg:pt-4",
                        isOpen ? "text-signal" : "text-ash group-hover:text-concrete"
                      )}>
                      {service.index}
                    </span>
                    <span className="display-md !text-[clamp(1.7rem,4.6vw,4.4rem)] uppercase transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2 md:group-hover:translate-x-4">
                      {service.title}
                    </span>
                    <span className="hidden text-ash lg:block lg:pr-6">{service.blurb}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "flex h-11 w-11 items-center justify-center border-[1.5px] transition-colors",
                        isOpen ? "border-signal bg-signal text-ink-deep" : "border-concrete group-hover:bg-concrete group-hover:text-ink-deep"
                      )}>
                      {isOpen ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden">
                      <div className="grid gap-8 pb-10 pt-1 sm:pl-[4rem] lg:grid-cols-12 lg:gap-10 lg:pb-14 lg:pl-[6rem]">
                        <div className="lg:col-span-5">
                          <p className="lede text-concrete/90 lg:hidden">{service.blurb}</p>
                          <p className="mt-4 text-ash lg:mt-0">{service.detail}</p>
                          <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1">
                            {service.deliverables.map(d => (
                              <li key={d} className="label flex items-center gap-3">
                                <span className="block h-2 w-2 shrink-0 bg-signal" aria-hidden />
                                {d}
                              </li>
                            ))}
                          </ul>
                          <button type="button" onClick={() => onJump("contact")} className="btn btn-signal mt-8">
                            Enquire about this
                          </button>
                        </div>
                        <div className="lg:col-span-7">
                          <div className="relative aspect-[16/10] overflow-hidden border-[1.5px] border-concrete/50">
                            <img
                              src={service.image}
                              alt={`${service.title}: a representative project`}
                              loading="lazy"
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <span className="label absolute bottom-0 left-0 bg-ink-deep px-3 py-2">
                              Ref. {service.index} — {service.title}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        <Reveal className="mt-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="lede max-w-[32rem] text-ash">
            Not sure which fits? Tell us about the space and we'll point you to the right starting point.
          </p>
          <button type="button" onClick={() => onJump("contact")} className="btn">
            Talk to the studio
          </button>
        </Reveal>
      </div>
    </section>
  );
}
