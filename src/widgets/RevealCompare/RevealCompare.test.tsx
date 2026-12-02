// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { revealDemo, revealDemoResults } from "./demo";
import { comparePrediction } from "./logic";
import { RevealCompare } from "./RevealCompare";

afterEach(cleanup);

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

test("renders the demo as text and respects reduced motion", () => {
  const onComplete = vi.fn();
  const { container } = render(
    <RevealCompare
      config={revealDemo}
      context={{
        results: revealDemoResults,
        seed: 1,
        reducedMotion: true,
        misconceptions,
      }}
      locked={false}
      value={undefined}
      onChange={vi.fn()}
      onComplete={onComplete}
    />,
  );
  expect(screen.getByText("30%")).toBeDefined();
  expect(screen.getByText("50%")).toBeDefined();
  expect(container.querySelector("[data-animate]")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onComplete).toHaveBeenCalledWith(
    expect.objectContaining({ complete: true }),
  );
});
