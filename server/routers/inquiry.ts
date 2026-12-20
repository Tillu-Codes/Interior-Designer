import { TRPCError } from "@trpc/server";
import type { Request } from "express";
import { inquirySchema } from "@shared/inquiry";
import { createInquiry } from "../db";
import { notifyOwner } from "../_core/notification";
import { publicProcedure, router } from "../_core/trpc";

/**
 * Tiny in-memory limiter: 5 requests per IP per hour.
 * Good enough to blunt form spam; the database stays the source of truth.
 */
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function clientKey(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];
  return (first ?? req.ip ?? "unknown").trim();
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  // Opportunistic cleanup so the map cannot grow without bound.
  if (hits.size > 2000) {
    hits.forEach((times, k) => {
      if (times.every(t => now - t >= WINDOW_MS)) hits.delete(k);
    });
  }
  return false;
}

export const inquiryRouter = router({
  submit: publicProcedure.input(inquirySchema).mutation(async ({ input, ctx }) => {
    // Honeypot: bots fill hidden fields. Pretend success, store nothing.
    if (input.website && input.website.trim().length > 0) {
      return { ok: true as const, reference: "SA-00000" };
    }

    if (isRateLimited(clientKey(ctx.req))) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: "You've sent several requests in a short time. Please try again in a little while.",
      });
    }

    let id: number;
    try {
      id = await createInquiry({
        name: input.name,
        email: input.email,
        phone: input.phone ? input.phone : null,
        projectType: input.projectType,
        budget: input.budget,
        timeline: input.timeline,
        message: input.message,
        palette: input.palette ? input.palette : null,
      });
    } catch (error) {
      console.error("[Inquiry] Failed to store inquiry:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "We couldn't save your request just now. Please try again in a moment.",
      });
    }

    const reference = `SA-${String(id).padStart(5, "0")}`;

    // Owner alert is best effort: a notification problem must never fail the submission.
    const lines = [
      `Reference: ${reference}`,
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      input.phone ? `Phone: ${input.phone}` : null,
      `Project: ${input.projectType}`,
      `Budget: ${input.budget}`,
      `Timeline: ${input.timeline}`,
      input.palette ? `Configurator palette: ${input.palette}` : null,
      "",
      input.message,
    ].filter((line): line is string => line !== null);

    notifyOwner({
      title: `New consultation request ${reference} — ${input.name}`.slice(0, 1200),
      content: lines.join("\n").slice(0, 19000),
    }).catch(error => {
      console.warn("[Inquiry] Owner notification failed:", error);
    });

    return { ok: true as const, reference };
  }),
});
