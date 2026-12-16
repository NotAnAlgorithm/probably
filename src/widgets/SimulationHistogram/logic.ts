import type { WidgetResult } from "../../engine/types";
import { simulateStreaks } from "../../lib/prob/coin";
import { deriveSeed } from "../../lib/prob/rng";
import { exampleLimit, type SimulationHistogramConfig } from "./schema";

export function histogramFor(
  config: SimulationHistogramConfig,
  seed: number,
  run: number,
) {
  const { histogram, examples } = simulateStreaks(
    config.params.length,
    config.runs,
    deriveSeed(seed, String(run)),
    exampleLimit,
  );
  return {
    histogram,
    examples,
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
