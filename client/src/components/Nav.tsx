import { NAV_LINKS, site } from "@/config/site";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark, Wordmark } from "./Brand";

interface NavProps {
  onJump: (id: string) => void;
  /** True while the intro loader is covering the page. */
  hidden?: boolean;
}

export function Nav({ onJump, hidden = false }: NavProps) {
  const { scrollTo, lock, unlock } = useSmoothScroll();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const { scrollY } = useScroll();
  const last = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", y => {
    const delta = y - last.current;
    setSolid(y > 24);
    if (Math.abs(delta) > 6) {
      setAway(delta > 0 && y > 240);
      last.current = y;
    }
  });

  // Highlight the section currently in the middle of the viewport.
  useEffect(() => {
    const ids = NAV_LINKS.map(l => l.id);
    const elements = ids.map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    elements.forEach(el => observer.observe(el));
    const top = document.getElementById("top");
    const topObserver = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) setActive("");
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    if (top) topObserver.observe(top);
    return () => {
      observer.disconnect();
      topObserver.disconnect();
    };
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
    unlock();
    toggleRef.current?.focus({ preventScroll: true });
  }, [unlock]);

  const openMenu = () => {
    setOpen(true);
    lock();
  };

  const go = (id: string) => {
    if (open) {
      setOpen(false);
      unlock();
      // allow the overlay to start closing before the page scrolls
      window.setTimeout(() => onJump(id), 120);
    } else {
      onJump(id);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeMenu]);

  // Close the menu if the viewport grows past the mobile layout.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024 && open) {
        setOpen(false);
        unlock();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, unlock]);

  return (
    <>
      <a
        href="#main"
        className="label sr-only z-[90] bg-signal px-4 py-3 font-bold text-ink-deep focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
          solid ? "bg-concrete/90 backdrop-blur-md" : "bg-concrete/70 backdrop-blur-sm",
          "border-b border-ink/25",
          (away && !open) || hidden ? "-translate-y-full" : "translate-y-0"
        )}>
        <div className="wrap flex h-full items-stretch justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo(0)}
            aria-label={`${site.name}, back to top`}
            className="flex items-center text-ink-deep">
            <Wordmark />
          </button>

          <nav aria-label="Primary" className="hidden items-stretch lg:flex">
            {NAV_LINKS.map(link => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                aria-current={active === link.id ? "true" : undefined}
                className={cn(
                  "label group relative flex items-center gap-2 border-l border-ink/20 px-5 transition-colors last:border-r hover:bg-ink-deep hover:text-concrete",
                  active === link.id && "text-ink-deep"
                )}>
                <span className="text-[0.6rem] opacity-60">{link.index}</span>
                <span>{link.label}</span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] origin-left bg-signal transition-transform duration-300",
                    active === link.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => go("contact")} className="btn btn-signal !min-h-[44px] !px-4 hidden sm:inline-flex">
              Book a consultation
            </button>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => (open ? closeMenu() : openMenu())}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative flex h-11 w-11 items-center justify-center border-[1.5px] border-ink-deep lg:hidden">
              <span className="sr-only">Menu</span>
              <span className="relative block h-3 w-5" aria-hidden>
                <span className="absolute left-0 top-0 block h-[2px] w-5 bg-ink-deep" />
                <span className="absolute bottom-0 left-0 block h-[2px] w-3 bg-ink-deep" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-lenis-prevent
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="on-dark bg-grain-ink-deep fixed inset-0 z-[60] flex flex-col overflow-y-auto text-concrete lg:hidden">
            <div className="wrap flex h-[var(--nav-h)] shrink-0 items-center justify-between border-b border-concrete/20">
              <span className="flex items-center gap-2.5">
                <Wordmark tone="light" />
              </span>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center border-[1.5px] border-concrete">
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>

            <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center py-6">
              <ul className="flex flex-col">
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-concrete/20 first:border-t">
                    <button
                      type="button"
                      onClick={() => go(link.id)}
                      className={cn(
                        "group flex min-h-[64px] w-full items-baseline justify-between gap-4 py-3 text-left transition-colors",
                        active === link.id ? "text-signal" : "text-concrete"
                      )}>
                      <span className="flex items-baseline gap-4">
                        <span className="label !text-[0.7rem] opacity-60">{link.index}</span>
                        <span className="text-[clamp(2.2rem,11vw,3.4rem)] font-semibold uppercase leading-none tracking-[-0.05em]">
                          {link.label}
                        </span>
                      </span>
                      <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform group-active:translate-x-1" />
                    </button>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="wrap shrink-0 pb-8 pt-2">
              <button type="button" onClick={() => go("contact")} className="btn btn-signal w-full">
                Book a consultation
              </button>
              <p className="label mt-5 flex flex-wrap items-center justify-between gap-2 opacity-70">
                <a href={`mailto:${site.email}`} className="underline underline-offset-4">
                  {site.email}
                </a>
                <span>{site.hours}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export { LogoMark };
