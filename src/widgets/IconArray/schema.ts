import { z } from "zod";

const label = z.string().trim().min(1);
const attribute = z.enum(["has", "positive"]);

export const iconArraySchema = z
  .object({
    n: z.int().positive(),
    attributes: z.object({
      has: z.array(z.int().nonnegative()),
      positive: z.array(z.int().nonnegative()),
    }),
    labels: z.object({ has: label, positive: label }),
    groupBy: attribute.optional(),
    highlight: attribute.optional(),
  })
  .superRefine(({ n, attributes }, context) => {
    for (const key of attribute.options) {
      const ids = attributes[key];
      if (ids.some((id) => id >= n) || new Set(ids).size !== ids.length) {
        context.addIssue({
          code: "custom",
          path: ["attributes", key],
          message:
            "Person IDs must be unique within an attribute and within the crowd",
        });
      }
    }
  });

export const iconArrayValueSchema = z.literal(true);
export type IconArrayConfig = z.infer<typeof iconArraySchema>;
