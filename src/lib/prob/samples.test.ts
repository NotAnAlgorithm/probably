import { expect, test } from "vitest";
import {
  countDailyShares,
  countNearShare,
  simulateDailyShares,
  summarizeDailyShares,
} from "./samples";

test("simulates reproducible daily shares from a seed", () => {
  expect(simulateDailyShares(2, 3, 0.5, 42)).toEqual([0.5, 0, 0.5]);
  const year = simulateDailyShares(10, 365, 0.5, 42);

  expect(year).toHaveLength(365);
  expect(year.every((share) => share >= 0 && share <= 1)).toBe(true);
  expect(simulateDailyShares(10, 365, 0.5, 42)).toEqual(year);
  expect(simulateDailyShares(10, 365, 0.5, 43)).not.toEqual(year);
});

test.each([
  [10, 63],
  [100, 6],
])(
  "a hospital with %i births a day averages about %i high-share days per year",
  (n, expected) => {
    const years = 200;
    const shares = simulateDailyShares(n, 365 * years, 0.5, 42);
    const daysAboveCutoff = shares.filter((share) => share > 0.6).length;

    expect(Math.round(daysAboveCutoff / years)).toBe(expected);
  },
);

test("handles zero days and rejects invalid sample sizes", () => {
  expect(simulateDailyShares(10, 0, 0.5, 42)).toEqual([]);
  expect(() => simulateDailyShares(0, 10, 0.5, 42)).toThrow(RangeError);
  expect(() => simulateDailyShares(-1, 10, 0.5, 42)).toThrow(RangeError);
});

test("summarizes the observed spread and excludes days at the cutoff", () => {
  expect(summarizeDailyShares([0.4, 0.6, 0.7, 0.5], 0.6)).toEqual({
    above: 1,
    range: { min: 0.4, max: 0.7 },
  });
  expect(summarizeDailyShares([], 0.6)).toEqual({ above: 0, range: null });
});

test("groups equal shares and includes both endpoints when counting near the average", () => {
  const shares = [0.45, 0.6, 0.5, 0.44, 0.5, 0.55, 0.56];
  expect(countDailyShares(shares)).toEqual([
    [0.44, 1],
    [0.45, 1],
    [0.5, 2],
    [0.55, 1],
    [0.56, 1],
    [0.6, 1],
  ]);
  expect(countNearShare(shares, 0.5, 0.05)).toBe(4);
});
