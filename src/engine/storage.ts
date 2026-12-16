import { z } from "zod";
import { jsonSchema, widgetResultSchema } from "./widgetTypes";

const progressSchema = z.record(
  z.string(),
  z.object({
    value: jsonSchema.optional(),
    result: widgetResultSchema.optional(),
    awaitingNext: z.literal(true).optional(),
  }),
);
export type LessonProgress = z.infer<typeof progressSchema>;

export function stepProgress(progress: LessonProgress, id: string) {
  return Object.hasOwn(progress, id) ? progress[id] : undefined;
}

function key(slug: string) {
  return `pl:v1:${slug}`;
}

const unsaved = new Map<string, LessonProgress>();
export function readProgress(slug: string): LessonProgress {
  const fallback = unsaved.get(slug);
  if (fallback) return fallback;
  try {
    const data = window.localStorage.getItem(key(slug));
    if (!data) return {};
    const parsed = progressSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function writeProgress(slug: string, progress: LessonProgress) {
  try {
    if (Object.keys(progress).length === 0)
      window.localStorage.removeItem(key(slug));
    else window.localStorage.setItem(key(slug), JSON.stringify(progress));
    unsaved.delete(slug);
  } catch {
    unsaved.set(slug, progress);
  }
}
