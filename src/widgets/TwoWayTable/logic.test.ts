import { expect, test } from "vitest";
import { fromTable } from "../../lib/prob/conditional";
import { twoWayTableDemo } from "./demo";
import { checkSelection, groupSize, ratioAt } from "./logic";
import { twoWayTableSchema } from "./schema";

test("changes the denominator for the same cell and rejects unrelated cells", () => {
  const table = fromTable([
    [160, 40],
    [120, 680],
  ]);
  expect(groupSize(table, "row-0")).toBe(200);
  expect(groupSize(table, "column-0")).toBe(280);
  expect(groupSize(table, "all")).toBe(1000);
  expect(ratioAt(table, "row-0", [0, 0])?.proportion).toBe(0.8);
  expect(ratioAt(table, "column-0", [0, 0])?.proportion).toBeCloseTo(0.5714);
  expect(ratioAt(table, "all", [0, 0])?.proportion).toBe(0.16);
  expect(ratioAt(table, "row-0", [1, 0])).toBeUndefined();
});

test("distinguishes a swapped group, grand total, and wrong cell", () => {
  const question = twoWayTableDemo.questions[0];
  expect(checkSelection(question, "all", [0, 0])).toMatchObject({
    misconception: "grand-total-denominator",
  });
  expect(checkSelection(question, "column-0", [0, 0])).toMatchObject({
    misconception: "inverse-conditional",
  });
  expect(checkSelection(question, "row-0", [0, 1])).toEqual({
    correct: false,
    part: "cell",
  });
  expect(checkSelection(question, "row-0", [0, 0])).toEqual({ correct: true });
});

test("rejects a question whose target falls outside its group or starts with an empty group", () => {
  expect(twoWayTableSchema.safeParse(twoWayTableDemo).success).toBe(true);
  expect(
    twoWayTableSchema.safeParse({
      ...twoWayTableDemo,
      questions: [{ ...twoWayTableDemo.questions[0], cell: [1, 0] }],
    }).success,
  ).toBe(false);
  expect(
    twoWayTableSchema.safeParse({
      ...twoWayTableDemo,
      counts: [
        [0, 0],
        [36, 24],
      ],
    }).success,
  ).toBe(false);
});
