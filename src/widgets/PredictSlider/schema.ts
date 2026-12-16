import { z } from "zod";
import { confidenceSchema } from "../../engine/widgetTypes";

export const predictSliderSchema = z
  .object({
    label: z.string().trim().min(1),
    description: z.string().trim().min(1).optional(),
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    unit: z.string(),
    confidenceHint: z.string().trim().min(1).optional(),
  })
  .superRefine(({ min, max, step }, context) => {
    const increments = (max - min) / step;
    if (
      min >= max ||
      !Number.isFinite(increments) ||
      Math.abs(increments - Math.round(increments)) > 1e-8
    ) {
      context.addIssue({
        code: "custom",
        path: ["max"],
        message: "The range must contain a whole number of steps",
      });
    }
  });

export const predictValueSchema = z.object({
  prediction: z.number().optional(),
  confidence: confidenceSchema.optional(),
});
export type PredictSliderConfig = z.infer<typeof predictSliderSchema>;
export type PredictValue = z.infer<typeof predictValueSchema>;
