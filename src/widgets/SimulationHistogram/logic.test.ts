import { expect, test } from "vitest";
import { simulateLongestRuns } from "../../lib/prob/coin";
import { deriveSeed } from "../../lib/prob/rng";
import { simulationHistogramDemo } from "./demo";
import { histogramFor, learnerRun } from "./logic";

test("counts sequences with streaks at or above the threshold using the recorded run", () => {
  const seed = 42;
  const config = simulationHistogramDemo;
  const expected = simulateLongestRuns(30, 1000, deriveSeed(seed, "0"));
  const first = histogramFor(config, seed, 0);
  expect(first.histogram).toEqual(expected);
  expect(first.hits).toBe(
    expected.slice(4).reduce((total, count) => total + count, 0),
  );
  const second = histogramFor(config, seed, 1);
  expect(second.histogram).not.toEqual(first.histogram);
  expect(histogramFor(config, seed, 1)).toEqual(second);
});

test("only marks an available run that fits the chart", () => {
  expect(learnerRun({ complete: true, value: 30 }, 30)).toBe(30);
  expect(learnerRun({ complete: true, value: 31 }, 30)).toBeUndefined();
  expect(learnerRun({ complete: false, value: 4 }, 30)).toBeUndefined();
});
