import { z } from "zod";
import { isMisconceptionId } from "../content/misconceptions";
import type {
  MisconceptionFeedback,
  MisconceptionId,
} from "../content/misconceptions";
import { confidenceLevels } from "../lib/prob/calibration";

import type { Phase } from "./schema";

export type { Confidence } from "../lib/prob/calibration";
export const misconceptionIdSchema = z.custom<MisconceptionId>(
  (value) => typeof value === "string" && isMisconceptionId(value),
  "Unknown misconception",
);
export const confidenceSchema = z.literal(confidenceLevels);
export const jsonSchema = z.json();
export type JsonValue = z.infer<typeof jsonSchema>;

export const widgetResultSchema = z.object({
  complete: z.boolean(),
  counts: z.array(z.int().nonnegative()).optional(),
  correct: z.boolean().optional(),
  value: jsonSchema,
  confidence: confidenceSchema.optional(),
  misconceptionsShown: z.array(misconceptionIdSchema).optional(),
});

export type WidgetResult = z.infer<typeof widgetResultSchema>;

export const rangeFeedbackSchema = z.object({
  range: z
    .tuple([z.number(), z.number()])
    .refine(([min, max]) => min <= max, "Range must be ordered"),
  misconception: misconceptionIdSchema.optional(),
  message: z.string().trim().min(1),
});
export const optionFeedbackSchema = z.object({
  option: z.string().trim().min(1),
  misconception: misconceptionIdSchema.optional(),
  message: z.string().trim().min(1),
});
export type FeedbackRule = z.infer<
  typeof rangeFeedbackSchema | typeof optionFeedbackSchema
>;

export interface WidgetContext {
  baselineTiming?: "early" | "late" | "unknown";
  baseline?: Readonly<Partial<Record<MisconceptionId, string>>>;
  results: Readonly<Partial<Record<string, Readonly<WidgetResult>>>>;
  seed: number;
  reducedMotion: boolean;
  phase?: Phase;
  misconceptions: Readonly<Record<MisconceptionId, MisconceptionFeedback>>;
}

export interface WidgetProps<Config, Value extends JsonValue> {
  config: Config;
  value: Value | undefined;
  onChange: (value: Value) => void;
  onComplete: (result: WidgetResult) => void;
  context: WidgetContext;
  locked: boolean;
  result?: Readonly<WidgetResult>;
}
