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
    workedExample: z
      .object({
        prompt: text,
        action: text,
        explanation: text,
        counts: z.array(
          z.tuple([z.int().nonnegative(), z.int().nonnegative()]),
        ),
      })
      .optional(),
    slider: z
      .object({
        sizes: z.array(sampleSize).min(2).optional(),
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
  )
  .refine(
    ({ groups, slider }) => {
      if (!slider?.sizes) return true;
      const { sizes, min, max } = slider;
      return (
        new Set(sizes).size === sizes.length &&
        sizes.includes(groups[0].n) &&
        sizes.some((n) => n > groups[0].n) &&
        sizes.every((n) => n >= min && n <= max)
      );
    },
    {
      path: ["slider", "sizes"],
      message:
        "Choose distinct sizes in range including the starting group and a larger group.",
    },
  )
  .refine(
    ({ workedExample, buildYear, groups }) =>
      !workedExample ||
      (buildYear &&
        workedExample.counts.length === groups.length &&
        workedExample.counts.every(
          ([before, after], index) =>
            after === before + 1 && after <= groups[index].n,
        )),
    {
      message:
        "The worked example must change one outcome in each simulated group",
      path: ["workedExample"],
    },
  );

const exploring = z.object({
  phase: z.literal("explore"),
  prediction,
  size: sampleSize,
  checked: z.boolean(),
});

export const sampleExplorerValueSchema = z.discriminatedUnion("phase", [
  z.object({
    phase: z.literal("simulate"),
    daysShown: z.int().nonnegative(),
    compared: z.boolean().optional(),
  }),
  z.object({ phase: z.literal("predict"), prediction: prediction.optional() }),
  exploring,
]);

export type SampleExplorerConfig = z.infer<typeof sampleExplorerSchema>;
export type SampleExplorerValue = z.infer<typeof sampleExplorerValueSchema>;
export type Exploration = z.infer<typeof exploring>;
