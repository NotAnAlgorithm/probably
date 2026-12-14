import { z } from "zod";

const rate = z.number().min(0).max(1);
const denominator = z.number().min(2).max(1000);
const estimate = z.int().min(0).max(100);
export const prevalenceStep = 0.25;
export const prevalenceExplorerSchema = z.object({
  sensitivity: rate,
  falsePositiveRate: rate,
  predictAt: denominator,
  conditionName: z.string().trim().min(1).optional(),
});

const prediction = z.object({ phase: z.literal("predict"), estimate });
const exploration = z.object({
  phase: z.literal("explore"),
  estimate,
  position: z.number().min(0).max(100).multipleOf(prevalenceStep),
  checkedPrediction: z.boolean(),
});
export const prevalenceValueSchema = z.discriminatedUnion("phase", [
  prediction,
  exploration,
]);

export type PrevalenceConfig = z.infer<typeof prevalenceExplorerSchema>;
export type PrevalenceValue = z.infer<typeof prevalenceValueSchema>;
export type Exploration = z.infer<typeof exploration>;
