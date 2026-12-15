import { z } from "zod";
import { misconceptionIdSchema } from "../../engine/widgetTypes";
import { fromTable } from "../../lib/prob/conditional";
import { groupSize, ratioAt } from "./logic";

const text = z.string().trim().min(1);
const axis = z.literal([0, 1]);
export const groupSchema = z.enum([
  "row-0",
  "row-1",
  "column-0",
  "column-1",
  "all",
]);
const cellSchema = z.tuple([axis, axis]);
const count = z.int().nonnegative();
const countPair = z.tuple([count, count]);
const questionSchema = z.object({
  prompt: text,
  group: groupSchema,
  cell: cellSchema,
});

export const twoWayTableSchema = z
  .object({
    caption: text,
    rows: z.tuple([text, text]),
    cols: z.tuple([text, text]),
    totalLabel: text,
    counts: z.tuple([countPair, countPair]),
    questions: z.array(questionSchema).min(1),
  })
  .superRefine(({ counts, questions }, context) => {
    let table: ReturnType<typeof fromTable>;
    try {
      table = fromTable(counts);
    } catch {
      context.addIssue({
        code: "custom",
        path: ["counts"],
        message: "The total must be a safe integer.",
      });
      return;
    }
    for (const [index, question] of questions.entries()) {
      if (
        groupSize(table, question.group) === 0 ||
        !ratioAt(table, question.group, question.cell)
      ) {
        context.addIssue({
          code: "custom",
          path: ["questions", index],
          message: "The answer cell must belong to a nonempty group.",
        });
      }
    }
  });

export const twoWayTableValueSchema = z.object({
  question: z.int().nonnegative(),
  group: groupSchema.optional(),
  cell: cellSchema.optional(),
  checked: z.boolean().optional(),
  misconceptionsShown: z.array(misconceptionIdSchema).optional(),
});

export type TableGroup = z.infer<typeof groupSchema>;
export type TableCell = z.infer<typeof cellSchema>;
export type TableQuestion = z.infer<typeof questionSchema>;
export type TwoWayTableConfig = z.infer<typeof twoWayTableSchema>;
export type TwoWayTableValue = z.infer<typeof twoWayTableValueSchema>;
