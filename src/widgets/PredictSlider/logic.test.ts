import { expect, test } from "vitest";
import { predictSliderDemo } from "./demo";
import { completePrediction } from "./logic";

test("only completes a valid prediction with a confidence rating", () => {
  expect(
    completePrediction(predictSliderDemo, { prediction: 60 }),
  ).toBeUndefined();
  expect(
    completePrediction(predictSliderDemo, {
      prediction: 60.5,
      confidence: 0.7,
    }),
  ).toBeUndefined();
  expect(
    completePrediction(predictSliderDemo, { prediction: 110, confidence: 0.7 }),
  ).toBeUndefined();
});
