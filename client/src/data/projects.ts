export type ProjectCategory = "Residential" | "Hospitality" | "Workspace";

export interface Project {
  id: string;
  code: string;
  title: string;
  category: ProjectCategory;
  typology: string;
  year: number;
  area: string;
  image: string;
  /** CSS aspect-ratio of the generated photograph, e.g. "4 / 5". */
  ratio: string;
  summary: string;
  materials: string[];
  scope: string;
  alt: string;
}

const A = "/images/async-images/hm8M9t9Pd90LIzVbyxZYHj";
const B = "/images/async-images/SjkWmfi1VS0UD1WLbAy8ha";

// Sample portfolio — replace the copy and photographs with real studio projects.
export const PROJECTS: Project[] = [
  {
    id: "monolith-house",
    code: "EXP.01",
    title: "Monolith House",
    category: "Residential",
    typology: "Living room",
    year: 2025,
    area: "4,200 sq ft",
    image: `${A}/image-1.webp`,
    ratio: "4 / 5",
    summary:
      "A double-height concrete shell softened by a single room of wool. We cut one slot of light and arranged everything else around where it lands at four in the afternoon.",
    materials: ["Board-formed concrete", "Honed travertine", "Smoked oak", "Wool bouclé"],
    scope: "Full interior design, furniture and lighting",
    alt: "Double-height concrete living room with a low sofa and an orange lounge chair",
  },
  {
    id: "slab-suite",
    code: "EXP.02",
    title: "Slab Suite",
    category: "Residential",
    typology: "Primary bedroom",
    year: 2025,
    area: "620 sq ft",
    image: `${A}/image-2.webp`,
    ratio: "3 / 2",
    summary:
      "A bedroom reduced to a bed, a block of stone and a wall of sheer linen. Micro-cement runs unbroken from floor to ceiling so the room reads as one calm volume.",
    materials: ["Micro-cement", "Travertine", "Washed linen", "White oak"],
    scope: "Interior architecture, joinery and soft furnishings",
    alt: "Serene bedroom with micro-cement walls and a low platform bed",
  },
  {
    id: "block-kitchen",
    code: "EXP.03",
    title: "Block Kitchen",
    category: "Residential",
    typology: "Kitchen",
    year: 2024,
    area: "480 sq ft",
    image: `${A}/image-3.webp`,
    ratio: "1 / 1",
    summary:
      "One cast concrete island, blackened steel doors and a single slot window. The kitchen behaves like a workshop bench that happens to be beautiful.",
    materials: ["Cast concrete", "Blackened steel", "Smoked oak", "Enamel"],
    scope: "Kitchen design, bespoke cabinetry, lighting",
    alt: "Monolithic concrete kitchen island with blackened steel cabinetry",
  },
  {
    id: "stillwater-bath",
    code: "EXP.04",
    title: "Stillwater Bath",
    category: "Residential",
    typology: "Bathroom",
    year: 2024,
    area: "310 sq ft",
    image: `${A}/image-4.webp`,
    ratio: "3 / 4",
    summary:
      "Carved from travertine and polished concrete, lit only from above. A freestanding stone bath sits in the middle of the room like a found object.",
    materials: ["Travertine", "Polished concrete", "Brushed brass", "Skylight glass"],
    scope: "Bathroom design, stone detailing, lighting",
    alt: "Sculptural travertine bathroom with a freestanding stone bathtub",
  },
  {
    id: "anker-lounge",
    code: "EXP.05",
    title: "Anker Lounge",
    category: "Hospitality",
    typology: "Hotel lounge",
    year: 2025,
    area: "2,800 sq ft",
    image: `${A}/image-5.webp`,
    ratio: "4 / 5",
    summary:
      "A hotel lounge built around one sweeping concrete bar. Low charcoal seating, brass pendants and a few orange cushions keep the room warm after dark.",
    materials: ["Cast concrete", "Charcoal leather", "Brushed brass", "Velvet"],
    scope: "Concept, interior architecture, FF&E, lighting design",
    alt: "Boutique hotel lounge with a curved concrete bar and brass pendant lights",
  },
  {
    id: "cinder-restaurant",
    code: "EXP.06",
    title: "Cinder Restaurant",
    category: "Hospitality",
    typology: "Restaurant",
    year: 2023,
    area: "3,400 sq ft",
    image: `${B}/image-1.webp`,
    ratio: "3 / 2",
    summary:
      "Fire is the brief. Textured plaster walls, a communal oak table and a low line of glowing globes give a dining room that gets better as the evening gets darker.",
    materials: ["Textured plaster", "Oak", "Blackened steel", "Hand-blown glass"],
    scope: "Full restaurant interior, custom furniture, lighting",
    alt: "Fine-dining restaurant with a long oak table and glowing globe pendants",
  },
  {
    id: "foundry-studio",
    code: "EXP.07",
    title: "Foundry Studio",
    category: "Workspace",
    typology: "Creative studio",
    year: 2024,
    area: "5,600 sq ft",
    image: `${B}/image-2.webp`,
    ratio: "4 / 3",
    summary:
      "A converted foundry for a design team. We kept the raw columns and tall windows, then added long oak desks and steel shelving that can be rearranged in an afternoon.",
    materials: ["Existing concrete", "Smoked oak", "Blackened steel", "Felt"],
    scope: "Workplace strategy, interior design, furniture",
    alt: "Converted foundry studio with raw concrete columns and long oak desks",
  },
  {
    id: "gallery-loft",
    code: "EXP.08",
    title: "Gallery Loft",
    category: "Workspace",
    typology: "Home office",
    year: 2023,
    area: "900 sq ft",
    image: `${B}/image-3.webp`,
    ratio: "3 / 4",
    summary:
      "A home office that behaves like a gallery. A floating concrete stair, one large painting and a skylight that draws a moving line of light across the floor.",
    materials: ["Micro-cement", "Travertine", "Black leather", "Steel"],
    scope: "Interior design, art placement, lighting",
    alt: "Gallery-like loft office with a floating concrete staircase and skylight",
  },
];

export const PROJECT_FILTERS = ["All", "Residential", "Hospitality", "Workspace"] as const;
export type ProjectFilter = (typeof PROJECT_FILTERS)[number];
