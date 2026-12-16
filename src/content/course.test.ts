import { courseOutline } from "./courseOutline";
import { expect, test } from "vitest";
import { lessons, validateCourse } from "./course";

test("validates the lesson data shipped with the course", () => {
  expect(lessons.length).toBeGreaterThan(0);
  expect(() => validateCourse()).not.toThrow();
});

test("reports the lesson slug when authored content is invalid", () => {
  expect(() => validateCourse([{ ...lessons[0], title: "" }])).toThrow(
    'Invalid lesson "sample"',
  );
});

test("the public outline follows the lessons and tracks their final steps", () => {
  expect(
    lessons
      .filter((l) => l.slug !== "sample")
      .map(({ slug, title, minutes, steps }) => ({
        slug,
        title,
        minutes,
        last: steps.at(-1)?.id,
      })),
  ).toEqual(courseOutline);
});

test("transfer questions vary correct positions across longer practice sets", () => {
  for (const lesson of lessons) {
    const keys = lesson.steps.flatMap((step) =>
      step.phase === "transfer" &&
      step.kind === "widget" &&
      step.widget.type === "choice"
        ? [step.widget.config.options.findIndex((o) => o.correct)]
        : [],
    );
    if (keys.length >= 3) expect(new Set(keys).size).toBeGreaterThan(1);
  }
});
