// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { quickCheckItems } from "../../content/quickCheck";
import type { WidgetResult } from "../../engine/types";
import { QuickCheck } from "./QuickCheck";
import type { QuickCheckValue } from "./schema";

afterEach(cleanup);

test("resumes an unfinished baseline and records answers without giving feedback", () => {
  const onComplete = vi.fn();
  function Check() {
    const [value, onChange] = useState<QuickCheckValue>({
      answers: { "gamblers-fallacy": "half" },
      selected: "larger",
    });
    const [result, setResult] = useState<WidgetResult>();
    return (
      <QuickCheck
        config={{ mode: "pre", items: quickCheckItems.slice(0, 2) }}
        context={{ results: {}, seed: 1, misconceptions, reducedMotion: true }}
        value={value}
        onChange={onChange}
        locked={false}
        result={result}
        onComplete={(answer) => {
          onComplete(answer);
          setResult(answer);
        }}
      />
    );
  }

  render(<Check />);
  expect(
    screen.getByRole("heading", { name: "Question 2 of 2" }),
  ).toBeDefined();
  expect(
    screen.getByRole<HTMLInputElement>("radio", {
      name: "The person who draws 100 times",
    }).checked,
  ).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Finish quick check" }));
  expect(onComplete).toHaveBeenCalledWith({
    complete: true,
    value: { "gamblers-fallacy": "half", "sample-size-ignored": "larger" },
  });
  expect(screen.getByText("Your quick check is complete.")).toBeDefined();
  expect(screen.queryByText("Incorrect")).toBeNull();
});
