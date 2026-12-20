import { cn } from "@/lib/utils";

/** Arch-and-door mark: a doorway (the room) with one signal-orange panel (the light). */
export function LogoMark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  const stroke = tone === "ink" ? "#1c1c1b" : "#d9d6cf";
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7 shrink-0", className)} aria-hidden="true" focusable="false">
      <path d="M5 28V14a11 11 0 0 1 22 0v14" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="butt" />
      <rect x="12" y="16" width="8" height="12" fill="#ff5a1f" />
    </svg>
  );
}

export function Wordmark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} />
      <span className="flex flex-col leading-none">
        <span className="text-[1.15rem] font-bold uppercase tracking-[-0.05em]">Sienna</span>
        <span className="label mt-[3px] !text-[0.56rem] !tracking-[0.22em] opacity-70">Atelier</span>
      </span>
    </span>
  );
}
