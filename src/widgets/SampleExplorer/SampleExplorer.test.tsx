// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { sampleExplorerDemo } from "./demo";
import { SampleExplorer } from "./SampleExplorer";
import type { SampleExplorerConfig, SampleExplorerValue } from "./schema";

afterEach(cleanup);

const config: SampleExplorerConfig = {
  ...sampleExplorerDemo,
  groups: [sampleExplorerDemo.groups[0]],
  slider: {
    min: 5,
    max: 500,
    label: "Births per day",
    prompt: "What happens to the spread as the group size grows?",
    explanation: "Larger groups usually stay nearer the same middle.",
  },
};

function Demo({ onComplete }: { onComplete: (result: WidgetResult) => void }) {
  const [value, setValue] = useState<SampleExplorerValue>();
  const [result, setResult] = useState<WidgetResult>();
  return (
    <SampleExplorer
      config={config}
      value={value}
      result={result}
      context={{ seed: 42, reducedMotion: true, results: {}, misconceptions }}
      locked={Boolean(result)}
      onChange={setValue}
      onComplete={(submission) => {
        setResult(submission);
        onComplete(submission);
      }}
    />
  );
}

test("shows one complete seeded year per demo group with a live textual summary", () => {
  const { container } = render(
    <SampleExplorer
      config={sampleExplorerDemo}
      value={undefined}
      context={{ seed: 42, reducedMotion: true, results: {}, misconceptions }}
      locked={false}
      onChange={() => {}}
      onComplete={() => {}}
    />,
  );
  expect(
    container.querySelectorAll("svg[aria-hidden=true] circle"),
  ).toHaveLength(730);
  const summaries = screen.getAllByRole("status");
  expect(summaries[0].textContent).toContain("of 365 days above 60%");
  expect(summaries[1].textContent).toContain("of 365 days above 60%");
});

test("locks a prediction before exploring and retains the final observed year", () => {
  const onComplete = vi.fn();
  render(<Demo onComplete={onComplete} />);
  const submit = screen.getByRole<HTMLButtonElement>("button", {
    name: "Lock in my prediction",
  });
  expect(submit.disabled).toBe(true);
  expect(screen.queryByRole("slider")).toBeNull();

  fireEvent.click(screen.getByRole("radio", { name: "Narrower" }));
  fireEvent.click(submit);
  const slider = screen.getByRole("slider", { name: "Births per day" });
  expect(document.activeElement).toBe(slider);
  const continueButton = screen.getByRole<HTMLButtonElement>("button", {
    name: "Continue",
  });
  fireEvent.change(slider, { target: { value: "5" } });
  expect(continueButton.disabled).toBe(true);
  fireEvent.change(slider, { target: { value: "500" } });
  expect(continueButton.disabled).toBe(false);
  expect(screen.getByText(config.slider!.explanation)).toBeDefined();
  expect(screen.getByText("Starting size")).toBeDefined();
  expect(screen.getByText("(10 per day)")).toBeDefined();
  expect(screen.getByText("Your selected size")).toBeDefined();
  expect(screen.getByText("(500 per day)")).toBeDefined();

  fireEvent.click(continueButton);
  expect(onComplete).toHaveBeenCalledWith({
    complete: true,
    value: {
      phase: "explore",
      prediction: "narrower",
      size: 500,
      checked: true,
    },
  });
  expect(screen.queryByRole("slider")).toBeNull();
  expect(screen.getByText("(500 per day)")).toBeDefined();
});
