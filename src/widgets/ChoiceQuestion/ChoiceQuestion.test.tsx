// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { choiceDemo } from "./demo";
import { completeChoice } from "./logic";
import { choiceSchema } from "./schema";

afterEach(cleanup);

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

test("renders the demo and withholds marked feedback on a deferred answer", () => {
  const props = {
    value: undefined,
    onChange: vi.fn(),
    onComplete: vi.fn(),
    context: { seed: 1, results: {}, reducedMotion: true, misconceptions },
  };
  const { rerender } = render(
    <ChoiceQuestion {...props} config={choiceDemo} locked={false} />,
  );
  expect(screen.getByRole("radio", { name: "Less than 50%" })).toBeDefined();
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: "Check my answer" })
      .disabled,
  ).toBe(true);

  const config = { ...choiceDemo, feedbackMode: "deferred" } as const;
  const result = completeChoice(config, { option: "lower", confidence: 0.9 });
  rerender(
    <ChoiceQuestion {...props} config={config} result={result} locked />,
  );
  expect(screen.getByText("Your answer: Less than 50%")).toBeDefined();
  expect(screen.queryByText("The gambler’s fallacy")).toBeNull();

  rerender(
    <ChoiceQuestion {...props} config={choiceDemo} result={result} locked />,
  );
  expect(screen.getByText("The gambler’s fallacy")).toBeDefined();
  expect(screen.getByText(/This one surprises most people/)).toBeDefined();
});
