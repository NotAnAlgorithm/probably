import { expect, test } from "vitest";
import { choiceDemo } from "./demo";
import { completeChoice } from "./logic";
import { choiceSchema } from "./schema";

test("requires confidence and records whether the selected option is correct", () => {
  expect(completeChoice(choiceDemo, { option: "lower" })).toBeUndefined();
  expect(
    completeChoice(choiceDemo, { option: "unknown", confidence: 0.7 }),
  ).toBeUndefined();
  expect(
    completeChoice(choiceDemo, { option: "lower", confidence: 0.9 }),
  ).toMatchObject({
    complete: true,
    correct: false,
    value: "lower",
    confidence: 0.9,
    misconceptionsShown: ["gamblers-fallacy"],
  });
});

test("rejects an incorrect option with neither a misconception nor feedback", () => {
  expect(
    choiceSchema.safeParse({
      ...choiceDemo,
      options: [
        choiceDemo.options[0],
        { id: "other", label: "Other", correct: false },
      ],
    }).success,
  ).toBe(false);
});
