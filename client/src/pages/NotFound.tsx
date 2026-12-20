import { Wordmark } from "@/components/Brand";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

// Hosting answers this path with HTTP 404 while still serving the app.
const NOT_FOUND_PATH = "/404";

// Render for unknown routes. The redirect is irreversible, so it only runs once the route is known to be missing.
export default function NotFound() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    const previousTitle = document.title;
    document.title = "Room not found | Sienna Atelier";

    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="bg-grain-ink-deep on-dark relative flex min-h-[100svh] flex-col justify-between overflow-hidden p-5 text-concrete sm:p-10">
      <header className="flex items-center justify-between">
        <Wordmark tone="light" />
        <p className="label text-ash">Error 404</p>
      </header>

      <div>
        <p className="label mb-4 text-signal">Room not found</p>
        <h1 className="display-xl !text-[clamp(5rem,26vw,22rem)] !leading-[0.78]">
          404<span className="text-signal">.</span>
        </h1>
        <p className="lede mt-8 max-w-[30rem] text-ash">
          This door opens onto an empty wall. The page you were looking for has moved, or never existed.
        </p>
        <button type="button" onClick={() => setLocation("/")} className="btn btn-signal mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to the studio
        </button>
      </div>

      <p className="label text-ash">Sienna Atelier — Interior design for homes, hotels and workspaces</p>
    </main>
  );
}
