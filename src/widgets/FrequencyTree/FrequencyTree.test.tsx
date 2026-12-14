// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { frequencyTreeDemo } from "./demo";
import { FrequencyTree } from "./FrequencyTree";
import type { FrequencyTreeConfig, FrequencyValue } from "./schema";

afterEach(cleanup);

function Demo({
  onComplete,
  config = frequencyTreeDemo,
}: {
  onComplete: (result: WidgetResult) => void;
  config?: FrequencyTreeConfig;
}) {
  const [value, setValue] = useState<FrequencyValue>();
  return (
    <FrequencyTree
      config={config}
      value={value}
      onChange={setValue}
      onComplete={onComplete}
      context={{ seed: 42, reducedMotion: true, results: {}, misconceptions }}
      locked={false}
    />
  );
}

const button = (name: string) => screen.getByRole("button", { name });
const entry = (group: string, label: string) =>
  within(screen.getByRole("group", { name: group })).getByRole("textbox", {
    name: label,
  });

function enterCounts(falsePositives = "89", truePositives = "9") {
  const fields = [
    [entry("With the condition", "People in this group"), "10"],
    [entry("With the condition", "Tested positive"), truePositives],
    [entry("Without the condition", "People in this group"), "990"],
    [entry("Without the condition", "Tested positive"), falsePositives],
  ] as const;
  for (const [field, value] of fields)
    fireEvent.change(field, { target: { value } });
}

test("checks the demo, focuses the first error and lays out all four leaves after success", () => {
  const onComplete = vi.fn();
  render(<Demo onComplete={onComplete} />);
  expect(screen.getAllByRole("textbox")).toHaveLength(4);
  expect(screen.queryByText("9 out of 98")).toBeNull();
  enterCounts("90");
  fireEvent.click(button("Check counts"));
  const field = entry("Without the condition", "Tested positive");
  expect(document.activeElement).toBe(field);
  expect(field.getAttribute("aria-invalid")).toBe("true");
  const feedback = document.getElementById(
    field.getAttribute("aria-describedby")!,
  );
  expect(feedback?.textContent).toBe(
    "Incorrect. Check this count against the crowd.",
  );
  expect(screen.getByText("Check this count against the crowd.")).toBeDefined();
  fireEvent.change(field, { target: { value: "89" } });
  expect(field.hasAttribute("aria-invalid")).toBe(false);
  expect(screen.queryByText("Incorrect.")).toBeNull();
  expect(screen.queryByText("9 out of 98")).toBeNull();
  fireEvent.click(button("Check counts"));
  expect(screen.getByText("9 out of 98")).toBeDefined();
  expect(document.activeElement?.textContent).toContain("9.2%");
  expect(screen.getByText("901")).toBeDefined();
  expect(screen.getByText("1", { exact: true })).toBeDefined();
  fireEvent.click(button("Continue"));
  expect(onComplete).toHaveBeenCalledWith({
    complete: true,
    value: frequencyTreeDemo.expected,
  });
});

test("explains an empty denominator", () => {
  const config = {
    ...frequencyTreeDemo,
    expected: {
      ...frequencyTreeDemo.expected,
      truePositives: 0,
      falsePositives: 0,
    },
  };
  render(<Demo config={config} onComplete={vi.fn()} />);
  enterCounts("0", "0");
  fireEvent.click(button("Check counts"));
  expect(screen.getByText("Nobody tested positive.")).toBeDefined();
});
