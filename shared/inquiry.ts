import { z } from "zod";

/**
 * Single source of truth for the consultation form.
 * Imported by the React form (inline validation) and the tRPC router (server validation).
 */
export const PROJECT_TYPES = [
  "Residential",
  "Hospitality",
  "Workspace",
  "Something else",
] as const;

export const BUDGETS = [
  "Under ₹15L",
  "₹15L – ₹40L",
  "₹40L – ₹1Cr",
  "₹1Cr +",
  "Not sure yet",
] as const;

export const TIMELINES = [
  "As soon as possible",
  "1 – 3 months",
  "3 – 6 months",
  "Just exploring",
] as const;

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 2000;

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please tell us your name.")
    .max(120, "That name is a little long — please shorten it."),
  email: z
    .string()
    .trim()
    .min(1, "We need an email address to reply to.")
    .max(320, "That email address is too long.")
    .email("That email address doesn't look right."),
  phone: z
    .string()
    .trim()
    .max(40, "That phone number is too long.")
    .refine(
      value => value === "" || (/^[+()\d\s.-]+$/.test(value) && value.replace(/\D/g, "").length >= 7),
      "Use at least 7 digits (spaces, + and - are fine)."
    )
    .optional(),
  projectType: z.enum(PROJECT_TYPES, { error: "Choose the kind of project." }),
  budget: z.enum(BUDGETS, { error: "Choose an indicative budget." }),
  timeline: z.enum(TIMELINES, { error: "Choose when you'd like to start." }),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Tell us a little more (at least ${MESSAGE_MIN} characters).`)
    .max(MESSAGE_MAX, `Please keep it under ${MESSAGE_MAX} characters.`),
  /** Palette summary attached from the 3D configurator. */
  palette: z.string().trim().max(400).optional(),
  /** Honeypot: real visitors never see or fill this. */
  website: z.string().max(200).optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
