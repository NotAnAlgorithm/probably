import { z } from "zod";

export const calibrationSummarySchema = z.object({
  resultsFrom: z
    .array(z.string().trim().min(1))
    .min(1)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Each result must be counted once",
    ),
});
export const calibrationSummaryValueSchema = z.null();
export type CalibrationSummaryConfig = z.infer<typeof calibrationSummarySchema>;
