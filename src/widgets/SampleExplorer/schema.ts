import { z } from "zod";

const text = z.string().trim().min(1);
const proportion = z.number().min(0).max(1);
const sampleSize = z.int().positive();
const prediction = z.enum(["narrower", "same", "wider"]);

const group = z.object({
  label: text,
  n: sampleSize,
  days: z.int().positive(),
  p: proportion,
});

export const sampleExplorerSchema = z
  .object({
    groups: z.array(group).min(1).max(2),
    shareLabel: text,
    threshold: proportion,
    buildYear: z.boolean().optional(),
    slider: z
      .object({
        min: sampleSize,
        max: sampleSize,
        label: text,
        prompt: text,
        explanation: text,
      })
      .optional(),
  })
  .refine(
    ({ groups, slider, buildYear }) =>
      !slider ||
      (!buildYear &&
        groups.length === 1 &&
        slider.min <= groups[0].n &&
        groups[0].n < slider.max),
    {
      message:
        "A slider needs one group whose starting size can increase within the range",
      path: ["slider"],
    },
  );

const exploring = z.object({
  phase: z.literal("explore"),
  prediction,
  size: sampleSize,
  checked: z.boolean(),
});

export const sampleExplorerValueSchema = z.discriminatedUnion("phase", [
  z.object({ phase: z.literal("simulate"), daysShown: z.int().nonnegative() }),
  z.object({ phase: z.literal("predict"), prediction: prediction.optional() }),
  exploring,
]);

export type SampleExplorerConfig = z.infer<typeof sampleExplorerSchema>;
export type SampleExplorerValue = z.infer<typeof sampleExplorerValueSchema>;
export type Exploration = z.infer<typeof exploring>;
