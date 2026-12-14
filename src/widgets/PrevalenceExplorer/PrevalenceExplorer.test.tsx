// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { prevalenceExplorerDemo } from "./demo";
import { prevalenceScale } from "./logic";
import { prevalenceStep } from "./schema";
import { PrevalenceExplorer } from "./PrevalenceExplorer";
import type { PrevalenceValue } from "./schema";

afterEach(cleanup);

function Demo({ onComplete }: { onComplete: (result: WidgetResult) => void }) {
  const [value, setValue] = useState<PrevalenceValue>();
  const [result, setResult] = useState<WidgetResult>();
  return (
    <PrevalenceExplorer
      config={prevalenceExplorerDemo}
      value={value}
      result={result}
      locked={Boolean(result)}
      onChange={setValue}
      onComplete={(next) => {
        onComplete(next);
        setResult(next);
      }}
      context={{ seed: 42, reducedMotion: true, results: {}, misconceptions }}
    />
  );
}

test("the demo locks a prediction, updates the same crowd, and checks it at the target", () => {
  const onComplete = vi.fn();
  const { container } = render(<Demo onComplete={onComplete} />);
  expect(
    screen.queryByRole("slider", { name: "How common is the condition?" }),
  ).toBeNull();
  fireEvent.change(screen.getByRole("slider", { name: "Your estimate" }), {
    target: { value: "60" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Lock in my estimate" }));

  const slider = screen.getByRole("slider", {
    name: "How common is the condition?",
  });
  expect(document.activeElement).toBe(slider);
  expect(slider.getAttribute("aria-valuetext")).toBe("1 in 100");
  expect(screen.getByText("9 out of 98")).toBeDefined();
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: "Continue" })
      .disabled,
  ).toBe(true);

  const dot = container.querySelector('[data-person-id="42"]');
  const target = prevalenceScale(5).indexOf(5) * prevalenceStep;
  fireEvent.change(slider, { target: { value: String(target) } });
  expect(slider.getAttribute("aria-valuetext")).toBe("1 in 5");
  expect(container.querySelector('[data-person-id="42"]')).toBe(dot);
  expect(screen.getByText("180 out of 252")).toBeDefined();
  expect(
    screen.getByRole("status", { name: "Test results" }).textContent,
  ).toContain("180 true positives and 72 false positives.");
  expect(screen.getByText("60%")).toBeDefined();

  fireEvent.change(slider, { target: { value: "99.75" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("1 in 2.03");
  expect(
    screen.getByRole("status", { name: "Test results" }).textContent,
  ).toContain("492 of 1,000");

  fireEvent.change(slider, { target: { value: "0" } });
  expect(screen.getByText(/At 1 in 5, 71.4%/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onComplete).toHaveBeenCalledWith({
    complete: true,
    value: {
      phase: "explore",
      estimate: 60,
      position: 0,
      checkedPrediction: true,
    },
  });
  expect(screen.queryByRole("slider")).toBeNull();
});
