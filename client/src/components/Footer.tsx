import { NAV_LINKS, site } from "@/config/site";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { ArrowUp, ArrowUpRight } from "lucide-react";

export function Footer({ onJump }: { onJump: (id: string) => void }) {
  const { scrollTo } = useSmoothScroll();
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-grain-ink-deep relative overflow-hidden pt-16 text-concrete sm:pt-24">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="label text-ash">Have a room in mind?</p>
            <button
              type="button"
              onClick={() => onJump("contact")}
              className="display-lg group mt-4 block text-left !text-[clamp(2.4rem,7vw,6.4rem)] transition-colors hover:text-signal">
              Let's talk
              <ArrowUpRight className="ml-2 inline-block h-[0.7em] w-[0.7em] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
            </button>
            <a href={`mailto:${site.email}`} className="label mt-6 inline-block break-all border-b border-concrete/50 pb-1 hover:border-signal hover:text-signal">
              {site.email}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 lg:col-span-6 lg:grid-cols-3">
            <div>
              <p className="label text-ash">Sitemap</p>
              <ul className="mt-4 grid gap-1">
                {NAV_LINKS.map(l => (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => onJump(l.id)}
                      className="flex min-h-[40px] items-center gap-3 text-left text-[1.05rem] hover:text-signal">
                      <span className="label text-ash">{l.index}</span>
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label text-ash">Studio</p>
              <ul className="mt-4 grid gap-3 text-[1.05rem]">
                <li>{site.hours}</li>
                <li>Site visits by appointment</li>
                <li>Replies {site.responseTime}</li>
              </ul>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <p className="label text-ash">Work with us</p>
              <ul className="mt-4 grid gap-3 text-[1.05rem]">
                <li>Residential</li>
                <li>Hospitality</li>
                <li>Workspace</li>
                <li>Space planning</li>
              </ul>
            </div>
          </nav>
        </div>
      </div>

      {/* Giant wordmark, scaled to the container so it always fills the width */}
      <div className="wrap mt-16 sm:mt-24" aria-hidden>
        <svg viewBox="0 0 1000 250" className="block w-full select-none" role="presentation" focusable="false">
          <text
            x="0"
            y="238"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fill="#d9d6cf"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 336, letterSpacing: "-0.06em" }}>
            SIENNA
          </text>
        </svg>
      </div>

      <div className="border-t border-concrete/20">
        <div className="wrap flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <p className="label text-ash">
            © {year} {site.name}. Interior design for homes, hotels and workspaces.
          </p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="label flex min-h-[44px] items-center gap-2 border-[1.5px] border-concrete px-4 hover:bg-signal hover:text-ink-deep">
            Back to top <ArrowUp className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
