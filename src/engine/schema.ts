import { z } from "zod";
import {
  widgetRegistry,
  type WidgetConfig,
  type WidgetReference,
} from "./widgetRegistry";
import { misconceptionIdSchema } from "./widgetTypes";

export const phases = [
  "commit",
  "build",
  "simulate",
  "reconcile",
  "explain",
  "explore",
  "transfer",
  "recap",
] as const;
const text = z.string().trim().min(1);
const stepBase = z.object({
  id: text,
  phase: z.enum(phases),
  prompt: text.optional(),
  reference: text.optional(),
});
const proseStep = stepBase.extend({ kind: z.literal("prose"), body: text });
const widgetStep = stepBase.extend({
  kind: z.literal("widget"),
  stage: z.boolean().optional(),
  widget: z.object({ type: text, config: z.unknown() }),
});
const lessonShape = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: text,
  hook: text,
  progressLabels: z.partialRecord(z.enum(phases), text).optional(),
  intro: text.optional(),
  minutes: z.number().positive(),
  seed: z.int(),
  misconceptions: z.array(misconceptionIdSchema),
  steps: z.array(z.discriminatedUnion("kind", [proseStep, widgetStep])).min(1),
  recap: z.tuple([text, text, text]),
});

type WidgetValidator = {
  schema: z.ZodType;
  references?: (config: unknown) => readonly WidgetReference[];
};

export function createLessonSchema(
  registry: Readonly<Record<string, WidgetValidator>>,
) {
  return lessonShape.superRefine((lesson, context) => {
    const earlier = new Map<string, string>();
    for (const [index, step] of lesson.steps.entries()) {
      const issue = (message: string, suffix: (string | number)[]) =>
        context.addIssue({
          code: "custom",
          message,
          path: ["steps", index, ...suffix],
        });

      if (earlier.has(step.id)) issue("Step IDs must be unique", ["id"]);
      if (step.kind === "widget") {
        const { type, config } = step.widget;
        const widget = Object.hasOwn(registry, type)
          ? registry[type]
          : undefined;
        if (!widget) {
          issue("Unknown widget", ["widget", "type"]);
        } else {
          const parsed = widget.schema.safeParse(config);
          if (!parsed.success) {
            for (const error of parsed.error.issues) {
              issue(error.message, [
                "widget",
                "config",
                ...error.path.map(String),
              ]);
            }
          } else {
            for (const reference of widget.references?.(config) ?? []) {
              const target = earlier.get(reference.stepId);
              if (target === undefined)
                issue("Reference must point to an earlier step", [
                  "widget",
                  "config",
                ]);
              else if (reference.type && target !== reference.type)
                issue("Reference points to an incompatible widget", [
                  "widget",
                  "config",
                ]);
            }
          }
        }
      }
      earlier.set(step.id, step.kind === "widget" ? step.widget.type : "prose");
    }
  });
}

type LessonShape = z.infer<typeof lessonShape>;
export type Phase = (typeof phases)[number];
export type Step =
  | z.infer<typeof proseStep>
  | (Omit<z.infer<typeof widgetStep>, "widget"> & { widget: WidgetConfig });
export type Lesson = Omit<LessonShape, "steps"> & { steps: Step[] };

export const lessonSchema = createLessonSchema(widgetRegistry);
