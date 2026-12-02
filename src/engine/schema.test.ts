import { expect, test } from "vitest";
import { z } from "zod";
import { createLessonSchema } from "./schema";

const schema = createLessonSchema({
  "test-widget": {
    schema: z.object({ from: z.string().optional() }),
    references: (config) => {
      const { from } = z.object({ from: z.string().optional() }).parse(config);
      return from ? [{ stepId: from, type: "test-widget" }] : [];
    },
  },
});
const start = {
  id: "start",
  phase: "commit",
  kind: "widget",
  widget: { type: "test-widget", config: {} },
};
const compare = {
  ...start,
  id: "compare",
  phase: "reconcile",
  widget: { ...start.widget, config: { from: "start" } },
};
const lesson = {
  slug: "sample",
  title: "Sample",
  hook: "A brief example.",
  minutes: 1,
  misconceptions: ["gamblers-fallacy"],
  seed: 42,
  steps: [start, compare],
  recap: ["First", "Second", "Third"],
};

test("accepts a typed lesson with a backward reference", () => {
  expect(schema.safeParse(lesson).success).toBe(true);
});

test.each([
  { steps: [start, { ...compare, id: "start" }] },
  { steps: [compare, start] },
  {
    steps: [
      start,
      {
        ...compare,
        widget: { ...compare.widget, config: { from: "missing" } },
      },
    ],
  },
  { steps: [{ ...start, kind: "prose", body: "Text" }, compare] },
  { steps: [{ ...start, widget: { ...start.widget, type: "toString" } }] },
  { steps: [{ ...start, widget: { ...start.widget, config: { from: 3 } } }] },
  { recap: ["One", "Two"] },
  { misconceptions: ["invented-id"] },
])("rejects invalid content %#", (patch) => {
  expect(schema.safeParse({ ...lesson, ...patch }).success).toBe(false);
});
