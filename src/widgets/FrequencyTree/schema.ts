import { reasoningSchema } from "../../ui/ReasoningQuestion";
import { z } from "zod";
import { summarizeTestCounts } from "../../lib/prob/bayes";

export const treeFields = [
  "withCondition",
  "truePositives",
  "withoutCondition",
  "falsePositives",
] as const;
export type TreeField = (typeof treeFields)[number];

const label = z.string().trim().min(1);
const count = z.int().nonnegative();
const expected = z.object({
  withCondition: count,
  withoutCondition: count,
  truePositives: count,
  falsePositives: count,
});
export const frequencyTreeSchema = z.object({
  labels: z.object({
    population: label,
    withCondition: label,
    withoutCondition: label,
    positive: label,
    negative: label,
  }),
  question: reasoningSchema.optional(),
  conditionName: label.optional(),
  expected: expected.refine((counts) => {
    try {
      return summarizeTestCounts(counts).population > 0;
    } catch {
      return false;
    }
  }, "The population must be positive and each positive count must fit its branch"),
});

export const frequencyValueSchema = z.object({
  answers: z.partialRecord(z.enum(treeFields), z.string()),
  checked: z.enum(["retry", "accepted"]).optional(),
});

export type FrequencyTreeConfig = z.infer<typeof frequencyTreeSchema>;
export type FrequencyValue = z.infer<typeof frequencyValueSchema>;
