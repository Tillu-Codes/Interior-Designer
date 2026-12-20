import { MOOD_ORDER, MOODS, type MoodId } from "@/three/presets";
import { cn } from "@/lib/utils";

interface MoodSwitchProps {
  value: MoodId;
  onChange: (mood: MoodId) => void;
  /** Visual variant: `hero` follows the hero's CSS variables, `panel` is for the configurator. */
  variant?: "hero" | "panel";
  className?: string;
}

const SHORT: Record<MoodId, string> = { morning: "AM", golden: "Gold", evening: "Eve" };

export function MoodSwitch({ value, onChange, variant = "hero", className }: MoodSwitchProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Lighting mood"
      className={cn(
        "inline-flex border",
        variant === "hero" ? "border-[var(--hero-fg)] text-[var(--hero-fg)]" : "border-concrete/60 text-concrete",
        className
      )}>
      {MOOD_ORDER.map((id, i) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cn(
              "label min-h-[44px] px-3 py-2 text-center transition-colors sm:px-4",
              i > 0 && (variant === "hero" ? "border-l border-[var(--hero-fg)]" : "border-l border-concrete/60"),
              active ? "bg-signal text-ink-deep font-bold" : "hover:bg-signal/20"
            )}>
            <span className="sm:hidden">{SHORT[id]}</span>
            <span className="hidden sm:inline">{MOODS[id].label}</span>
          </button>
        );
      })}
    </div>
  );
}
