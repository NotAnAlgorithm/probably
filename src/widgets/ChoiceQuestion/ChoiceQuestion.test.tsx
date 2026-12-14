// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { choiceDemo } from "./demo";
import { completeChoice } from "./logic";

afterEach(cleanup);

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
  expect(screen.queryByText("Incorrect")).toBeNull();

  rerender(
    <ChoiceQuestion {...props} config={choiceDemo} result={result} locked />,
  );
  expect(screen.getByText("Incorrect")).toBeDefined();
  expect(screen.getByText("You were 90% sure of that answer.")).toBeDefined();
  expect(screen.getByText("The gambler’s fallacy.")).toBeDefined();
  expect(screen.getByText("Correct answer: 50%")).toBeDefined();

  rerender(
    <ChoiceQuestion
      {...props}
      config={choiceDemo}
      result={completeChoice(choiceDemo, { option: "half", confidence: 0.9 })}
      locked
    />,
  );
  expect(screen.getByText("Correct", { exact: true })).toBeDefined();
});
