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

export const quickCheckSchema = z.object({
  mode: z.literal("pre"),
  items: z
    .array(checkItemSchema)
    .min(1)
    .refine(
      (items) => new Set(items.map(({ id }) => id)).size === items.length,
      "Check items must have unique misconception IDs",
    ),
});
export const checkAnswersSchema = z.partialRecord(misconceptionIdSchema, text);
export const quickCheckValueSchema = z.object({
  answers: checkAnswersSchema,
  selected: text.optional(),
});

export type CheckItem = z.infer<typeof checkItemSchema>;
export type CheckAnswers = z.infer<typeof checkAnswersSchema>;
export type QuickCheckConfig = z.infer<typeof quickCheckSchema>;
export type QuickCheckValue = z.infer<typeof quickCheckValueSchema>;
