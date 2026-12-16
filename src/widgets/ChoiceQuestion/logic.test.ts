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

test("practice requires the counts and deferred assessment scores them independently", () => {
  const config = { ...choiceDemo, counts: [{ label: "Total", expected: 45 }] };
  const draft = {
    option: config.options.find((o) => o.correct)!.id,
    confidence: 0.7 as const,
    entries: ["44"],
    checked: true,
  };
  expect(completeChoice(config, draft)).toBeUndefined();
  expect(completeChoice(config, draft, true)).toMatchObject({
    correct: false,
    counts: [44],
  });
  expect(completeChoice(config, { ...draft, entries: ["45"] })).toMatchObject({
    correct: true,
  });
});
