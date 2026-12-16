import { z } from "zod";

const attribute = z.enum(["has", "positive"]);
const text = z.string().trim().min(1);
const ids = z.array(z.int().nonnegative());
const stageSchema = z.object({
  attribute,
  label: text,
  hints: z.array(text).min(1).optional(),
  target: z.int().nonnegative(),
  within: z.object({ attribute, value: z.boolean() }).optional(),
  fillAfter: z.int().positive().optional(),
});

export const builderSchema = z
  .object({
    n: z.int().positive(),
    labels: z.object({ has: text, positive: text }),
    stages: z.array(stageSchema).min(1),
  })
  .superRefine(({ n, stages }, context) => {
    for (const [index, stage] of stages.entries()) {
      const earlier = stages.slice(0, index);
      const issue = (message: string, field: string) =>
        context.addIssue({
          code: "custom",
          message,
          path: ["stages", index, field],
        });
      let capacity = n;
      if (stage.within) {
        const { attribute: parent, value } = stage.within;
        const source = earlier.find(
          (entry) => entry.attribute === parent && !entry.within,
        );
        if (!source || parent === stage.attribute) {
          issue(
            "A scoped stage needs an earlier stage that marks its source attribute across the crowd",
            "within",
          );
        } else {
          capacity = value ? source.target : n - source.target;
        }
      }

      if (
        earlier.some(
          (entry) =>
            entry.attribute === stage.attribute &&
            (!entry.within ||
              !stage.within ||
              entry.within.attribute !== stage.within.attribute ||
              entry.within.value === stage.within.value),
        )
      ) {
        issue(
          "Stages for the same attribute must mark separate groups",
          "attribute",
        );
      }
      if (stage.target > capacity)
        issue("The target exceeds the size of this group", "target");
      if (stage.fillAfter !== undefined && stage.fillAfter >= stage.target) {
        issue(
          "Fill the rest must unlock before reaching the target",
          "fillAfter",
        );
      }
    }
  });

export const builderValueSchema = z.object({
  completed: z.array(ids),
  selected: ids,
  painted: ids,
  hintsShown: z.int().nonnegative().optional(),
  typedCount: z.string().optional(),
});

export type BuilderConfig = z.infer<typeof builderSchema>;
export type BuilderValue = z.infer<typeof builderValueSchema>;
