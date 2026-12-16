import type { WidgetResult } from "../../engine/types";
import { simulateLongestRuns } from "../../lib/prob/coin";
import { deriveSeed } from "../../lib/prob/rng";
import type { SimulationHistogramConfig } from "./schema";

export function histogramFor(
  config: SimulationHistogramConfig,
  seed: number,
  run: number,
) {
  const histogram = simulateLongestRuns(
    config.params.length,
    config.runs,
    deriveSeed(seed, String(run)),
  );
  return {
    histogram,
    hits: histogram
      .slice(config.threshold)
      .reduce((sum, count) => sum + count, 0),
  };
}

export function learnerRun(
  result: Readonly<WidgetResult> | undefined,
  length: number,
) {
  const mark = result?.value;
  return result?.complete &&
    typeof mark === "number" &&
    Number.isInteger(mark) &&
    mark >= 1 &&
    mark <= length
    ? mark
    : undefined;
}
