import { z } from "zod";

export const sequenceBuilderSchema = z.object({
  length: z.int().min(1).max(100),
});
export const sequenceBuilderValueSchema = z.array(z.enum(["H", "T"])).max(100);

export type SequenceBuilderConfig = z.infer<typeof sequenceBuilderSchema>;
export type SequenceBuilderValue = z.infer<typeof sequenceBuilderValueSchema>;
