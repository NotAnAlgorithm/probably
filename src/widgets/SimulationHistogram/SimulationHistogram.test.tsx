// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import {
  simulationHistogramDemo,
  simulationHistogramDemoResults,
} from "./demo";
import { histogramFor } from "./logic";
import { SimulationHistogram } from "./SimulationHistogram";

afterEach(cleanup);

test("shows saved individual trials before tallying the seeded results", () => {
  const props = {
    config: simulationHistogramDemo,
    context: {
      results: simulationHistogramDemoResults,
      seed: 42,
      reducedMotion: true,
      misconceptions,
    },
    value: undefined,
    onChange: vi.fn(),
    onComplete: vi.fn(),
    locked: false,
  };
  const { rerender } = render(<SimulationHistogram {...props} />);
  expect(screen.queryByText("Number of trials")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Simulate 30 flips" }));
  expect(props.onChange).toHaveBeenCalledWith({ examplesShown: 1 });
  rerender(<SimulationHistogram {...props} value={{ examplesShown: 1 }} />);
  const { examples } = histogramFor(props.config, 42, 0);
  expect(
    screen.getByRole("list", { name: "Flips in trial 1" }).children,
  ).toHaveLength(30);
  expect(screen.getByRole("status").textContent).toContain(
    `That adds one trial to the bar for ${examples[0].streak.length}.`,
  );
  rerender(<SimulationHistogram {...props} value={{ examplesShown: 3 }} />);
  fireEvent.click(
    screen.getByRole("button", { name: "Simulate the remaining 997 trials" }),
  );
  expect(props.onChange).toHaveBeenCalledWith(0);
  rerender(<SimulationHistogram {...props} value={0} />);
  const status = screen.getByRole("status");
  expect(document.activeElement).toBe(status);
  expect(
    screen.getByText("Longest streak of exactly 1: 0 trials"),
  ).toBeDefined();
  expect(status.textContent).toContain("Your longest streak was 3.");
  expect(status.textContent).toContain(
    String(histogramFor(props.config, 42, 0).hits),
  );

  fireEvent.click(screen.getByRole("button", { name: "Run again" }));
  expect(props.onChange).toHaveBeenCalledWith(1);
  rerender(<SimulationHistogram {...props} value={1} />);
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(props.onComplete).toHaveBeenCalledWith({ complete: true, value: 1 });
  rerender(
    <SimulationHistogram
      {...props}
      locked
      result={{ complete: true, value: 1 }}
    />,
  );
  expect(status.textContent).toContain(
    String(histogramFor(props.config, 42, 1).hits),
  );
  expect(screen.queryByRole("button", { name: "Run again" })).toBeNull();
});
