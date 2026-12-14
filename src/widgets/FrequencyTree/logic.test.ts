import { expect, test } from "vitest";
import { frequencyTreeDemo as demo } from "./demo";
import { checkTree } from "./logic";
import { frequencyTreeSchema } from "./schema";

test("checks each count and distinguishes missing, fractional, and incorrect values", () => {
  expect(
    checkTree(demo.expected, {
      truePositives: "8",
      withoutCondition: "990.5",
      falsePositives: "89",
    }),
  ).toEqual({
    withCondition: "Enter a count.",
    truePositives: "Check this count against the crowd.",
    withoutCondition: "Use a whole number.",
  });
  expect(
    checkTree(demo.expected, {
      withCondition: "10",
      withoutCondition: "990",
      truePositives: "9",
      falsePositives: "89",
    }),
  ).toEqual({});
});

test("allows no positives and rejects invalid branch totals", () => {
  expect(
    frequencyTreeSchema.safeParse({
      ...demo,
      expected: { ...demo.expected, truePositives: 0, falsePositives: 0 },
    }).success,
  ).toBe(true);
  expect(
    frequencyTreeSchema.safeParse({
      ...demo,
      expected: { ...demo.expected, truePositives: 11 },
    }).success,
  ).toBe(false);
});
