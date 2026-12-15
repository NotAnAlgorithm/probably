import { z } from "zod";
import { confidenceSchema } from "../../engine/widgetTypes";

const text = z.string().trim().min(1);
export const statementSetSchema = z.object({
  statements: z
    .array(z.object({ text, valid: z.boolean(), explanation: text }))
    .min(1),
  requireConfidence: z.boolean().optional(),
});
const answers = z.array(z.boolean().nullable());
export const statementValueSchema = z.union([
  answers,
  z.object({ answers, confidence: confidenceSchema.optional() }),
]);
export type StatementSetConfig = z.infer<typeof statementSetSchema>;
export type StatementValue = z.infer<typeof statementValueSchema>;
