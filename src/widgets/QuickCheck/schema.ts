import { z } from "zod";
import { misconceptionIdSchema } from "../../engine/widgetTypes";

const text = z.string().trim().min(1);

export const checkItemSchema = z
  .object({
    id: misconceptionIdSchema,
    prompt: text,
    options: z.array(z.object({ id: text, label: text })).min(2),
    answer: text,
  })
  .refine(
    ({ options, answer }) =>
      new Set(options.map(({ id }) => id)).size === options.length &&
      options.some(({ id }) => id === answer),
    {
      message: "The answer must name one of the unique options",
      path: ["answer"],
    },
  );

const preCheck = z.object({
  mode: z.literal("pre"),
  items: z
    .array(checkItemSchema)
    .min(1)
    .refine(
      (items) => new Set(items.map(({ id }) => id)).size === items.length,
      "Check items must have unique misconception IDs",
    ),
});
export const reviewItemSchema = z
  .object({
    id: text,
    type: z.enum(["choice", "statement-set"]),
    prompt: text,
    options: z.array(z.object({ id: text, label: text })).min(2),
    answer: text,
    explanation: text,
    pair: misconceptionIdSchema.optional(),
    revisit: z.object({ slug: text, step: text, label: text }),
  })
  .refine(
    ({ options, answer }) =>
      new Set(options.map(({ id }) => id)).size === options.length &&
      options.some(({ id }) => id === answer),
    {
      message: "The answer must name one of the unique options",
      path: ["answer"],
    },
  );

const postCheck = z.object({
  mode: z.literal("post"),
  items: z.array(reviewItemSchema).min(1),
});
const review = postCheck.extend({ view: z.literal("review") });
const comparison = postCheck
  .extend({
    view: z.literal("comparison"),
    baselineItems: preCheck.shape.items,
  })
  .refine(
    ({ items, baselineItems }) =>
      baselineItems.every(
        ({ id }) => items.filter(({ pair }) => pair === id).length === 1,
      ),
    {
      message: "Each baseline item needs one matching checkpoint item",
      path: ["baselineItems"],
    },
  );
const post = z.discriminatedUnion("view", [review, comparison]);
export const quickCheckSchema = z.discriminatedUnion("mode", [preCheck, post]);

export const checkAnswersSchema = z.partialRecord(misconceptionIdSchema, text);
const preValue = z.object({
  answers: checkAnswersSchema,
  selected: text.optional(),
});
const reviewValue = z.object({ index: z.int().nonnegative() });
export const quickCheckValueSchema = z.union([preValue, reviewValue]);

export type CheckItem = z.infer<typeof checkItemSchema>;
export type CheckAnswers = z.infer<typeof checkAnswersSchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;
export type QuickCheckConfig = z.infer<typeof quickCheckSchema>;
export type QuickCheckValue = z.infer<typeof quickCheckValueSchema>;
export type PreCheckConfig = z.infer<typeof preCheck>;
export type PreCheckValue = z.infer<typeof preValue>;
export type ReviewConfig = z.infer<typeof review>;
export type ReviewValue = z.infer<typeof reviewValue>;

export type ComparisonConfig = z.infer<typeof comparison>;
