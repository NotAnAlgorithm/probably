import { lessonSchema } from "../engine/schema";
import type { Lesson } from "../engine/types";
import { sampleLesson } from "./lessons/sample";

export const lessons: readonly Lesson[] = [sampleLesson];

export function validateCourse(course: readonly Lesson[] = lessons) {
  for (const lesson of course) {
    const parsed = lessonSchema.safeParse(lesson);
    if (!parsed.success)
      throw new Error(
        `Invalid lesson "${lesson.slug}": ${parsed.error.message}`,
      );
  }
}
