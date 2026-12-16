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
