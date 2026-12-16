// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { spotTheFakeDemo } from "./demo";
import { makeRound } from "./logic";
import type { SpotTheFakeValue } from "./schema";
import { SpotTheFake } from "./SpotTheFake";

afterEach(cleanup);

test("reveals the answer only on check and waits for an explicit next round", () => {
  const submit = vi.fn();
  const rounds = [...spotTheFakeDemo.rounds, ...spotTheFakeDemo.rounds];
  function Demo() {
    const [value, setValue] = useState<SpotTheFakeValue>();
    return (
      <SpotTheFake
        config={{ rounds }}
        context={{ results: {}, seed: 42, reducedMotion: true, misconceptions }}
        value={value}
        onChange={setValue}
        onComplete={submit}
        locked={false}
      />
    );
  }
  render(<Demo />);
  expect(screen.queryByText(rounds[0].explanation)).toBeNull();
  const first = makeRound(rounds[0], 42, 0);
  fireEvent.click(
    screen.getByRole("radio", {
      name: `Sequence ${first.realSide.toUpperCase()}`,
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Check my pick" }));
  expect(screen.getByText(rounds[0].explanation)).toBeDefined();
  expect(document.activeElement).toBe(screen.getByRole("status"));
  expect(screen.getByRole("heading", { name: "Round 1 of 2" })).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Next round" }));
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { name: "Round 2 of 2" }),
  );
  expect(submit).not.toHaveBeenCalled();
});
