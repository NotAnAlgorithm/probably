// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { twoWayTableDemo } from "./demo";
import { TwoWayTable } from "./TwoWayTable";
import type { TwoWayTableValue } from "./schema";

afterEach(cleanup);

function Demo({ onComplete }: { onComplete: (result: WidgetResult) => void }) {
  const [value, setValue] = useState<TwoWayTableValue>();
  return (
    <TwoWayTable
      config={twoWayTableDemo}
      value={value}
      context={{ seed: 42, reducedMotion: false, results: {}, misconceptions }}
      locked={false}
      onChange={setValue}
      onComplete={onComplete}
    />
  );
}

const chooseGroup = (name: string) =>
  fireEvent.click(screen.getByRole("radio", { name }));
const chooseCell = () =>
  fireEvent.click(screen.getByRole("button", { name: /In shade, Flowered/ }));
const check = () =>
  fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));

test("builds the fraction, explains a wrong group and waits to continue", () => {
  const onComplete = vi.fn();
  render(<Demo onComplete={onComplete} />);
  expect(
    screen.queryByRole("button", { name: /In shade, Flowered/ }),
  ).toBeNull();

  chooseGroup("All plants");
  expect(screen.getByRole("status").textContent).toContain("? out of 100");
  chooseCell();
  check();
  expect(screen.getByRole("status").textContent).toContain(
    "Using the grand total",
  );
  expect(screen.queryByRole("button", { name: "Next question" })).toBeNull();

  chooseGroup("In shade");
  chooseCell();
  expect(screen.getByRole("status").textContent).toBe("12 out of 40 (30%)");
  check();
  expect(screen.getByRole("status").textContent).toContain("Correct");
  fireEvent.click(screen.getByRole("button", { name: "Next question" }));
  expect(document.activeElement?.textContent).toBe(
    "What share of flowering plants were in shade?",
  );
  chooseGroup("Flowered");
  chooseCell();
  check();
  expect(screen.getByRole("status").textContent).toContain(
    "12 out of 48 (25%)",
  );
  expect(onComplete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onComplete).toHaveBeenCalledWith({
    complete: true,
    value: null,
    misconceptionsShown: ["grand-total-denominator"],
  });
});
