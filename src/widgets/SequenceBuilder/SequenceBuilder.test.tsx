// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import type { WidgetResult } from "../../engine/types";
import { sequenceBuilderDemo } from "./demo";
import { SequenceBuilder } from "./SequenceBuilder";
import type { SequenceBuilderValue } from "./schema";

afterEach(cleanup);

test("accepts scoped keys and buttons, then locks and reports the streak", () => {
  const submit = vi.fn();
  function Demo() {
    const [value, setValue] = useState<SequenceBuilderValue>([]);
    const [result, setResult] = useState<WidgetResult>();
    return (
      <SequenceBuilder
        config={sequenceBuilderDemo}
        value={value}
        result={result}
        locked={false}
        context={{ results: {}, seed: 1, reducedMotion: true, misconceptions }}
        onChange={setValue}
        onComplete={(next) => {
          submit(next);
          setResult(next);
        }}
      />
    );
  }

  render(<Demo />);
  const heads = screen.getByRole("button", { name: "Heads" });
  const lock = screen.getByRole<HTMLButtonElement>("button", {
    name: "Lock in my sequence",
  });
  expect(lock.disabled).toBe(true);
  heads.focus();
  for (let flip = 0; flip < sequenceBuilderDemo.length; flip++) {
    fireEvent.keyDown(heads, { key: "h" });
  }
  fireEvent.click(screen.getByRole("button", { name: "Undo flip" }));
  expect(screen.getByRole("status").textContent).toContain("29 of 30 flips");
  fireEvent.click(screen.getByRole("button", { name: "Tails" }));
  fireEvent.click(lock);
  expect(submit).toHaveBeenCalledWith({ complete: true, value: 29 });
  expect(screen.getByRole("status").textContent).toContain("29 flips in a row");
  expect(screen.queryByRole("button", { name: "Heads" })).toBeNull();
});
