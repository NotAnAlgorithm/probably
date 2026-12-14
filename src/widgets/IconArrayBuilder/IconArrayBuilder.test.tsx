// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { iconArrayBuilderDemo } from "./demo";
import { IconArrayBuilder } from "./IconArrayBuilder";
import type { BuilderValue } from "./schema";

afterEach(cleanup);

function Demo({ onComplete }: { onComplete: (result: WidgetResult) => void }) {
  const [value, setValue] = useState<BuilderValue>();
  const [result, setResult] = useState<WidgetResult>();
  return (
    <IconArrayBuilder
      config={iconArrayBuilderDemo}
      context={{
        misconceptions,
        phase: "build",
        results: {},
        reducedMotion: true,
        seed: 42,
      }}
      locked={Boolean(result)}
      value={value}
      result={result}
      onChange={setValue}
      onComplete={(next) => {
        setResult(next);
        onComplete(next);
      }}
    />
  );
}

const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name });
function enterCount(count: number) {
  fireEvent.change(screen.getByRole("spinbutton", { name: "Number to mark" }), {
    target: { value: String(count) },
  });
  fireEvent.click(button("Set count"));
}

test("the demo gives keyboard entry at every stage and requires exact counts", () => {
  const onComplete = vi.fn();
  render(<Demo onComplete={onComplete} />);
  expect(button("Next group").disabled).toBe(true);
  enterCount(11);
  expect(screen.getByRole("status").textContent).toContain(
    "Remove 1 to continue.",
  );
  expect(button("Next group").disabled).toBe(true);
  enterCount(10);
  fireEvent.click(button("Next group"));
  expect(document.activeElement).toBe(
    screen.getByRole("heading", {
      name: "Mark the 9 positive tests in that group",
    }),
  );
  enterCount(9);
  fireEvent.click(button("Next group"));
  enterCount(5);
  expect(screen.queryByRole("button", { name: "Fill the rest" })).toBeNull();
  expect(button("Continue").disabled).toBe(true);
  enterCount(89);
  fireEvent.click(button("Continue"));
  const result = onComplete.mock.calls[0][0];
  expect(result.complete).toBe(true);
  expect(result.value.has).toHaveLength(10);
  expect(result.value.positive).toHaveLength(98);
  expect(
    screen.getByText("With the condition: 10. Tested positive: 98."),
  ).toBeDefined();
});
