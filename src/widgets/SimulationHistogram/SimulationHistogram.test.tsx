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

test("summarizes the seeded result, records reruns and replays the completed run", () => {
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
  const status = screen.getByRole("status");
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
