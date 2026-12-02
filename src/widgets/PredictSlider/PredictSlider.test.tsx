// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { PredictSlider } from "./PredictSlider";
import { predictSliderDemo } from "./demo";
import { completePrediction } from "./logic";

afterEach(cleanup);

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

test("renders the demo, submits a guess, and displays the locked prediction", () => {
  const props = {
    config: predictSliderDemo,
    value: { prediction: 60, confidence: 0.7 } as const,
    onChange: vi.fn(),
    onComplete: vi.fn(),
    context: { seed: 1, results: {}, reducedMotion: true, misconceptions },
  };
  const { rerender } = render(<PredictSlider {...props} locked={false} />);
  expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("60%");
  fireEvent.click(screen.getByRole("button", { name: "Lock in my guess" }));
  const result = { complete: true, value: 60, confidence: 0.7 } as const;
  expect(props.onComplete).toHaveBeenCalledWith(result);
  rerender(<PredictSlider {...props} result={result} locked />);
  expect(screen.queryByRole("slider")).toBeNull();
  expect(screen.getByText("60%")).toBeDefined();
});
