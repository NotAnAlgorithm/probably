import { lessonSchema } from "../engine/schema";
import type { Lesson } from "../engine/types";
import { checkpointLesson } from "./lessons/checkpoint";
import { outOfWhomLesson } from "./lessons/outOfWhom";
import { positiveTestLesson } from "./lessons/positiveTest";
import { sampleLesson } from "./lessons/sample";
import { smallSamplesLesson } from "./lessons/smallSamples";
import { streaksLesson } from "./lessons/streaks";
import { quickCheckLesson } from "./quickCheck";

export const lessons: readonly Lesson[] = [
  ...(import.meta.env.DEV ? [sampleLesson] : []),
  streaksLesson,
  smallSamplesLesson,
  outOfWhomLesson,
  positiveTestLesson,
  checkpointLesson,
];

export function validateCourse(
  course: readonly Lesson[] = [...lessons, quickCheckLesson],
) {
  for (const lesson of course) {
    const parsed = lessonSchema.safeParse(lesson);
    if (!parsed.success)
      throw new Error(
        `Invalid lesson "${lesson.slug}": ${parsed.error.message}`,
      );
  }
}
