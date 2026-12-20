import { Configurator } from "@/components/Configurator";
import { Contact, type ContactPrefill } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Loader } from "@/components/Loader";
import { Marquee } from "@/components/Marquee";
import { Nav } from "@/components/Nav";
import { Portfolio } from "@/components/Portfolio";
import { Process } from "@/components/Process";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Services } from "@/components/Services";
import { Studio } from "@/components/Studio";
import { Testimonials } from "@/components/Testimonials";
import type { Project } from "@/data/projects";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { useCallback, useEffect, useState } from "react";

export default function Home() {
  const { scrollTo } = useSmoothScroll();
  const [introDone, setIntroDone] = useState(false);
  const [prefill, setPrefill] = useState<ContactPrefill | null>(null);

  const jump = useCallback((id: string) => scrollTo(`#${id}`), [scrollTo]);

  const sendPalette = useCallback(
    (summary: string) => {
      setPrefill({
        id: Date.now(),
        palette: summary,
        message: `I'd love a room that feels like this: ${summary}.`,
      });
      // let the form pick up the palette before the page glides there
      window.setTimeout(() => jump("contact"), 60);
    },
    [jump]
  );

  const startLike = useCallback(
    (project: Project) => {
      setPrefill({
        id: Date.now(),
        projectType: project.category,
        message: `I'd like something in the spirit of ${project.title} (${project.typology.toLowerCase()}, ${project.year}).`,
      });
      window.setTimeout(() => jump("contact"), 160);
    },
    [jump]
  );

  // Restore scroll to the top on first paint so the pinned hero story always starts at chapter 0.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Loader onDone={() => setIntroDone(true)} />
      <ScrollProgress />
      <Cursor />
      <Nav onJump={jump} hidden={!introDone} />
      <main id="main">
        <Hero onJump={jump} />
        <Marquee />
        <Studio />
        <Configurator onSendPalette={sendPalette} />
        <Portfolio onStartLike={startLike} />
        <Services onJump={jump} />
        <Process />
        <Testimonials />
        <Contact prefill={prefill} />
      </main>
      <Footer onJump={jump} />
    </>
  );
}
