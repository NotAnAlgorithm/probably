import { expect, test } from "vitest";
import { deriveSeed } from "../../lib/prob/rng";
import { simulateDailyShares } from "../../lib/prob/samples";
import { moveSampleSize, plotDays, plotX, simulateGroup } from "./logic";

test("keeps every day on the right side of a strict cutoff", () => {
  const { points } = plotDays([0.4, 0.6, 0.601, 0.62, 0.77], 0.61);
  expect(points).toHaveLength(5);
  expect(points.map(({ above }) => above)).toEqual([
    false,
    false,
    false,
    true,
    true,
  ]);
  for (const point of points) {
    expect(point.x > plotX(0.61)).toBe(point.above);
  }
});

test("replays the per-group year and gives each comparison group a distinct seed", () => {
  const group = { label: "Hospital", n: 10, days: 365, p: 0.5 };
  const plot = simulateGroup(group, 0.6, 42, 0);
  const shares = simulateDailyShares(
    group.n,
    group.days,
    group.p,
    deriveSeed(42, "0"),
  );

  expect(plot.points).toHaveLength(365);
  expect(plot.above).toBe(shares.filter((share) => share > 0.6).length);
  expect(plot).toEqual(simulateGroup(group, 0.6, 42, 0));
  expect(plot).not.toEqual(simulateGroup(group, 0.6, 42, 1));
});

test("checks the prediction only once size has increased", () => {
  const state = {
    phase: "explore",
    prediction: "narrower",
    size: 10,
    checked: false,
  } as const;
  expect(moveSampleSize(state, 5, 10).checked).toBe(false);
  const larger = moveSampleSize(state, 100, 10);
  expect(larger).toMatchObject({ size: 100, checked: true });
  expect(moveSampleSize(larger, 5, 10).checked).toBe(true);
});
