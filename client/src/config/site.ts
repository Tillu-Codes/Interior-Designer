/**
 * Single place to rename the studio, change contact details or swap imagery.
 * Placeholder content is flagged so it is easy to replace with real details.
 */
export const site = {
  name: "Sienna Atelier",
  wordmark: "SIENNA",
  descriptor: "Interior Atelier",
  // Placeholder contact details — replace with the studio's real ones.
  email: "hello@siennaatelier.studio",
  responseTime: "within two working days",
  hours: "Mon – Sat, 10:00 – 18:00",
  founded: 2013,
} as const;

export const NAV_LINKS = [
  { id: "studio", label: "Studio", index: "01" },
  { id: "compose", label: "Compose", index: "02" },
  { id: "work", label: "Work", index: "03" },
  { id: "services", label: "Services", index: "04" },
  { id: "process", label: "Process", index: "05" },
  { id: "contact", label: "Contact", index: "06" },
] as const;

export const IMAGES = {
  heroPoster: "/images/async-images/SjkWmfi1VS0UD1WLbAy8ha/image-4.webp",
  materials: "/images/async-images/SjkWmfi1VS0UD1WLbAy8ha/image-5.webp",
} as const;
