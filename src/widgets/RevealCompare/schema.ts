import { reasoningSchema } from "../../ui/ReasoningQuestion";
import { z } from "zod";
import { crowdLabelsSchema } from "../../ui/crowdSchema";
import {
  optionFeedbackSchema,
  rangeFeedbackSchema,
} from "../../engine/widgetTypes";

const text = z.string().trim().min(1);
const base = z.object({ predictionFrom: text });
const numeric = base
  .extend({
    mode: z.literal("numeric"),
    min: z.number(),
    max: z.number(),
    actual: z.number(),
    label: text.optional(),
    unit: z.string(),
    feedback: z.array(rangeFeedbackSchema),
  })
  .refine(
    ({ min, max, actual }) => min < max && min <= actual && actual <= max,
    {
      message: "The actual value must fit the comparison scale",
      path: ["actual"],
    },
  );
const choice = base
  .extend({
    mode: z.literal("choice"),
    actual: text,
    options: z.array(z.object({ id: text, label: text })).min(2),
    feedback: z.array(optionFeedbackSchema),
  })
  .refine(
    ({ actual, options, feedback }) => {
      const ids = new Set(options.map(({ id }) => id));
      return (
        ids.size === options.length &&
        ids.has(actual) &&
        feedback.every(({ option }) => ids.has(option))
      );
    },
    {
      message: "Choice comparisons need unique option IDs and known answers",
      path: ["options"],
    },
  );

const testCrowd = base.extend({
  mode: z.literal("test-crowd"),
  crowdFrom: text,
  labels: crowdLabelsSchema,
  question: reasoningSchema.optional(),
  conditionName: text.optional(),
  feedback: z.array(rangeFeedbackSchema),
});

export type TestCrowdConfig = z.infer<typeof testCrowd>;
export const revealCompareSchema = z.discriminatedUnion("mode", [
  numeric,
  choice,
  testCrowd,
]);
export const revealValueSchema = z.literal(true);
export type RevealCompareConfig = z.infer<typeof revealCompareSchema>;
export type StandardRevealConfig = Exclude<
  RevealCompareConfig,
  TestCrowdConfig
>;
