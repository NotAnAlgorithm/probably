import { reasoningSchema } from "../../ui/ReasoningQuestion";
import { z } from "zod";
import {
  confidenceSchema,
  misconceptionIdSchema,
} from "../../engine/widgetTypes";

const text = z.string().trim().min(1);
const option = z
  .object({
    id: text,
    label: text,
    correct: z.boolean(),
    misconception: misconceptionIdSchema.optional(),
    feedback: text.optional(),
  })
  .refine(
    ({ correct, misconception, feedback }) =>
      correct || Boolean(misconception || feedback),
    {
      message: "An incorrect choice needs feedback or a misconception",
      path: ["feedback"],
    },
  );

export const choiceSchema = z
  .object({
    label: text,
    reasoning: reasoningSchema.optional(),
    counts: z
      .array(
        z.object({
          label: text,
          expected: z.int().nonnegative(),
          hint: text.optional(),
        }),
      )
      .min(1)
      .optional(),
    options: z.array(option).min(2),
    requireConfidence: z.boolean().optional(),
    feedbackMode: z.enum(["immediate", "deferred"]).optional(),
    answerCrowd: z
      .object({
        positives: z.int().positive(),
        matches: z.int().nonnegative(),
        matchLabel: text,
        positiveLabel: text,
        caption: text,
      })
      .refine(
        ({ positives, matches }) => matches <= positives,
        "The match count must fit the positive group",
      )
      .optional(),
  })
  .superRefine(({ options }, context) => {
    if (options.filter(({ correct }) => correct).length !== 1) {
      context.addIssue({
        code: "custom",
        path: ["options"],
        message: "A single-choice question needs exactly one correct choice",
      });
    }
    if (new Set(options.map(({ id }) => id)).size !== options.length) {
      context.addIssue({
        code: "custom",
        path: ["options"],
        message: "Option IDs must be unique",
      });
    }
  });

export const choiceValueSchema = z.object({
  entries: z.array(z.string()).optional(),
  checked: z.boolean().optional(),
  reasoning: z.int().nonnegative().optional(),
  option: text.optional(),
  confidence: confidenceSchema.optional(),
});
export type ChoiceConfig = z.infer<typeof choiceSchema>;
export type ChoiceValue = z.infer<typeof choiceValueSchema>;
