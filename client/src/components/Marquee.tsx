const ITEMS = [
  "Residential",
  "Hospitality",
  "Workspace",
  "Space planning",
  "Bespoke furniture",
  "Lighting design",
  "Material research",
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {ITEMS.map(item => (
        <li key={item} className="flex items-center">
          <span className="px-6 text-[clamp(1.6rem,3.6vw,3rem)] font-semibold uppercase leading-none tracking-[-0.04em] sm:px-10">
            {item}
          </span>
          <span className="block h-3 w-3 shrink-0 bg-ink-deep sm:h-4 sm:w-4" aria-hidden />
        </li>
      ))}
    </ul>
  );
}

/** Signal-orange band that drifts sideways. Pauses on hover; static for reduced motion. */
export function Marquee() {
  return (
    <section
      aria-label="What we design"
      className="marquee relative overflow-hidden border-y-[1.5px] border-ink-deep bg-signal py-5 text-ink-deep sm:py-7">
      <div className="marquee-track">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
