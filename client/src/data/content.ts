export interface Service {
  id: string;
  index: string;
  title: string;
  blurb: string;
  detail: string;
  deliverables: string[];
  image: string;
}

const A = "/images/async-images/hm8M9t9Pd90LIzVbyxZYHj";
const B = "/images/async-images/SjkWmfi1VS0UD1WLbAy8ha";

export const SERVICES: Service[] = [
  {
    id: "residential",
    index: "01",
    title: "Residential Design",
    blurb: "Whole-home interiors, from first walkthrough to the last lamp.",
    detail:
      "We design homes the way an architect designs a building: structure first, then light, then material, then objects. You get one coherent plan instead of a pile of nice rooms.",
    deliverables: ["Concept & material palette", "Layouts & elevations", "Lighting plan", "Furniture & procurement", "Site supervision"],
    image: `${A}/image-1.webp`,
  },
  {
    id: "hospitality",
    index: "02",
    title: "Hospitality",
    blurb: "Hotels, restaurants and lounges that get better after dark.",
    detail:
      "Commercial interiors have to look extraordinary and survive a thousand guests. We design for atmosphere and durability together, with operators in the room from day one.",
    deliverables: ["Brand-led concept", "Interior architecture", "FF&E specification", "Lighting design", "Opening-day styling"],
    image: `${A}/image-5.webp`,
  },
  {
    id: "planning",
    index: "03",
    title: "Space Planning",
    blurb: "Layouts, circulation and furniture plans, before you build.",
    detail:
      "The cheapest renovation is the one you plan properly. Send us your floor plan and we will test layouts, sightlines and storage until the space works, then hand you drawings any contractor can build from.",
    deliverables: ["Measured survey", "Three layout options", "Furniture plan", "3D walkthrough", "Contractor-ready drawings"],
    image: `${B}/image-2.webp`,
  },
  {
    id: "bespoke",
    index: "04",
    title: "Bespoke Furniture & Styling",
    blurb: "Custom pieces in oak, steel and stone. The final ten percent.",
    detail:
      "When nothing on the market is right, we draw it and have it made. Then we style the room: books, ceramics, art and plants, placed so the space feels lived in on handover day.",
    deliverables: ["Custom furniture design", "Maker coordination", "Art & object sourcing", "Handover styling day", "Care guide"],
    image: `${A}/image-3.webp`,
  },
];

export interface ProcessStep {
  index: string;
  title: string;
  weeks: string;
  copy: string;
  outputs: string[];
}

export const PROCESS: ProcessStep[] = [
  {
    index: "01",
    title: "Discover",
    weeks: "Weeks 1 – 2",
    copy: "We walk the space with you, measure everything and ask uncomfortable questions about how you actually live. You leave with a clear brief and a fixed fee.",
    outputs: ["Site survey", "Written brief", "Fixed-fee proposal"],
  },
  {
    index: "02",
    title: "Concept",
    weeks: "Weeks 3 – 5",
    copy: "Material palettes, layouts and a 3D walkthrough of the room. We present one strong idea, not twelve safe ones, and refine it with you.",
    outputs: ["Material palette", "Layout options", "3D walkthrough"],
  },
  {
    index: "03",
    title: "Develop",
    weeks: "Weeks 6 – 9",
    copy: "Every junction, joinery detail and light fitting is drawn and priced. Nothing is left for the site to improvise.",
    outputs: ["Detail drawings", "Lighting plan", "Procurement schedule"],
  },
  {
    index: "04",
    title: "Build",
    weeks: "Weeks 10 – 30",
    copy: "We coordinate trades and makers, visit site weekly and send you a short written report every Friday, with photographs.",
    outputs: ["Weekly site reports", "Quality checks", "Vendor coordination"],
  },
  {
    index: "05",
    title: "Handover",
    weeks: "Final week",
    copy: "One styling day to dress every shelf and surface, a snag list closed within days, and a check-in a year later to see how the rooms are ageing.",
    outputs: ["Styling day", "Snag list", "One-year check-in"],
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

// Sample testimonials — replace with real client words before launch.
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "They removed things instead of adding them. The house is quieter, brighter and somehow bigger, and every material feels like it was chosen for a reason.",
    name: "Meera & Karthik N.",
    detail: "Monolith House, residential",
  },
  {
    quote:
      "Our guests photograph the lounge before they check in. Revenue from the bar is up, and the room still feels calm at midnight.",
    name: "Rohan D.",
    detail: "Operator, Anker Lounge",
  },
  {
    quote:
      "The 3D walkthrough meant there were no surprises on site. What we approved on screen is exactly what we walk through every morning.",
    name: "Ishita P.",
    detail: "Founder, Foundry Studio",
  },
  {
    quote:
      "I came for a kitchen and left with a way of looking at light. Honest, precise people who are not afraid to say no.",
    name: "Arjun S.",
    detail: "Block Kitchen, residential",
  },
];

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

// Sample figures — update with the studio's real numbers.
export const STATS: Stat[] = [
  { value: 148, suffix: "", label: "Spaces completed" },
  { value: 12, suffix: "", label: "Years in practice" },
  { value: 9, suffix: "", label: "Design awards" },
  { value: 96, suffix: "%", label: "Clients who return or refer" },
];
