import { z } from "zod";

const name = z.string().trim().min(1);
const ids = z.array(z.int().nonnegative());

export const crowdLabelsSchema = z.object({ has: name, positive: name });
export const crowdMarksSchema = z.object({ has: ids, positive: ids });

export const builtCrowdSchema = crowdMarksSchema.extend({
  n: z.int().positive(),
  seed: z.int(),
});
