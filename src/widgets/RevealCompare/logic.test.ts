import { expect, test } from "vitest";
import { revealDemo, revealDemoResults } from "./demo";
import { comparePrediction } from "./logic";

test("compares a completed numeric or choice prediction using its matching feedback", () => {
  expect(comparePrediction(revealDemo, revealDemoResults.guess)).toMatchObject({
    prediction: 30,
    actual: 50,
    feedback: revealDemo.feedback[0],
  });
  expect(
    comparePrediction(revealDemo, { complete: false, value: 30 }),
  ).toBeUndefined();
  expect(
    comparePrediction(revealDemo, { complete: true, value: 101 }),
  ).toBeUndefined();
  const config = {
    mode: "choice",
    predictionFrom: "guess",
    actual: "a",
    options: [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
    feedback: [{ option: "b", message: "Try A." }],
  } as const;
  expect(
    comparePrediction(
      {
        ...config,
        options: [...config.options],
        feedback: [...config.feedback],
      },
      { complete: true, value: "b" },
    ),
  ).toMatchObject({
    prediction: "B",
    actual: "A",
    correct: false,
    feedback: config.feedback[0],
  });
});
