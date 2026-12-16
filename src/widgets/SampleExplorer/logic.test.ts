import { expect, test } from "vitest";
import { deriveSeed } from "../../lib/prob/rng";
import { simulateDailyShares } from "../../lib/prob/samples";
import {
  groupShares,
  moveSampleSize,
  plotDays,
  plotX,
  summarizeGroup,
} from "./logic";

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
  const plot = summarizeGroup(groupShares(group, 42, 0), 0.6);
  const shares = simulateDailyShares(
    group.n,
    group.days,
    group.p,
    deriveSeed(42, "0"),
  );

  expect(plot.points).toHaveLength(365);
  expect(plot.above).toBe(shares.filter((share) => share > 0.6).length);
  expect(groupShares(group, 42, 0)).toEqual(shares);
  expect(groupShares(group, 42, 1)).not.toEqual(shares);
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

test("suggested sample sizes always unlock exploration", async () => {
  const { sampleExplorerSchema } = await import("./schema");
  const { sampleExplorerDemo } = await import("./demo");
  const valid = (sizes: number[]) =>
    sampleExplorerSchema.safeParse({
      ...sampleExplorerDemo,
      groups: sampleExplorerDemo.groups.slice(0, 1),
      slider: {
        min: 5,
        max: 100,
        sizes,
        label: "Group size",
        prompt: "Predict the spread",
        explanation: "Compare the plots.",
      },
    }).success;
  expect(valid([10, 50, 100])).toBe(true);
  expect(valid([5, 10])).toBe(false);
  expect(valid([10, 200])).toBe(false);
  expect(valid([10, 10, 50])).toBe(false);
});
