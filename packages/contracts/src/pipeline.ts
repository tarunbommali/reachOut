import { z } from "zod";
export const Stage = z.enum([
  "review",
  "callback",
  "pending",
  "booked",
  "cancelled",
  "unknown",
]);
export type Stage = z.infer<typeof Stage>;
export const PipelineQuery = z.strictObject({
  search: z.string().max(80).trim().default(""),
  stage: Stage.optional(),
  batchId: z.uuid().optional(),
  size: z.number().int().min(1).max(50).default(25),
  cursor: z.string().min(16).max(768).optional(),
});
export type PipelineQuery = z.infer<typeof PipelineQuery>;
export const PipelineRow = z.object({
  id: z.string(),
  name: z.string(),
  number: z.string(),
  owner: z.string(),
  offer: z.string(),
  objective: z.string(),
  stage: Stage,
  nextStep: z.string(),
  due: z.string().nullable(),
  booking: z.enum(["none", "pending", "confirmed"]),
  slot: z.string().nullable(),
  restriction: z.enum(["confirmed", "pending", "unconfirmed"]).optional(),
});
export type PipelineRow = z.infer<typeof PipelineRow>;
export const PipelinePage = z.object({
  rows: z.array(PipelineRow).max(50),
  total: z.number().int().nonnegative(),
  groups: z.array(
    z.object({ stage: Stage, total: z.number().int().positive() }),
  ),
  batchAt: z.iso.datetime().optional(),
  next: z.string().optional(),
});
export type PipelinePage = z.infer<typeof PipelinePage>;
export const Timeline = z.object({
  summary: PipelineRow,
  source: z.enum(["manual", "csv", "unknown"]),
  purpose: z.string().optional(),
  sourceLabel: z.string().optional(),
  originalOwner: z.string().optional(),
  events: z
    .array(
      z.object({
        label: z.string(),
        at: z.iso.datetime().nullable(),
        date: z.iso.date().optional(),
      }),
    )
    .max(50),
  more: z.boolean(),
});
export type Timeline = z.infer<typeof Timeline>;
