import { z } from "zod";

const sideSchema = z.enum(["a", "b"]);
const roundSchema = z.object({
  fake: z.string().regex(/^[HT]{8,100}$/, "Use 8 to 100 H or T outcomes."),
  explanation: z.string().trim().min(1),
});
export const spotTheFakeSchema = z.object({
  rounds: z.array(roundSchema).min(1).max(10),
});
export const spotTheFakePicksSchema = z.array(sideSchema).max(10);
export const spotTheFakeValueSchema = z.object({
  picks: spotTheFakePicksSchema,
  selected: sideSchema.optional(),
  reviewing: z.boolean(),
});

export type SpotSide = z.infer<typeof sideSchema>;
export type SpotRound = z.infer<typeof roundSchema>;
export type SpotTheFakeConfig = z.infer<typeof spotTheFakeSchema>;
export type SpotTheFakeValue = z.infer<typeof spotTheFakeValueSchema>;
