import { z } from "zod";

const text = z.string().trim().min(1);
export const statementSetSchema = z.object({
  statements: z
    .array(z.object({ text, valid: z.boolean(), explanation: text }))
    .min(1),
});
export const statementValueSchema = z.array(z.boolean().nullable());
export type StatementSetConfig = z.infer<typeof statementSetSchema>;
export type StatementValue = z.infer<typeof statementValueSchema>;
