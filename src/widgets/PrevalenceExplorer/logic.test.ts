import { expect, test } from "vitest";
import { prevalenceExplorerDemo as demo } from "./demo";
import {
  crowdFor,
  denominatorAt,
  exploreAt,
  frequenciesAt,
  prevalenceScale,
  startExploring,
} from "./logic";
import { prevalenceExplorerSchema, prevalenceStep } from "./schema";

test("includes the endpoints, baseline and exact prediction target in increasing prevalence order", () => {
  const stops = prevalenceScale(83);
  expect(stops[0]).toBe(1000);
  expect(stops.at(-1)).toBe(2);
  expect(stops).toContain(100);
  expect(stops).toContain(20);
  expect(stops).toContain(83);
  expect(denominatorAt(prevalenceScale(5), 85.25)).toBe(5);
  expect(prevalenceScale(999)[0]).toBe(1000);
  expect(
    stops.every((stop, index) => index === 0 || stop <= stops[index - 1]),
  ).toBe(true);
});

test("checks the prediction at its target and keeps it checked when the slider moves", () => {
  const state = startExploring(50, 5);
  expect(state).toEqual({
    phase: "explore",
    estimate: 50,
    position: 37,
    checkedPrediction: false,
  });
  const scale = prevalenceScale(5);
  expect(exploreAt(state, 85, scale, 5).checkedPrediction).toBe(false);
  const checked = exploreAt(state, scale.indexOf(5) * prevalenceStep, scale, 5);
  expect(checked.checkedPrediction).toBe(true);
  expect(exploreAt(checked, 100, scale, 5)).toMatchObject({
    position: 100,
    checkedPrediction: true,
    estimate: 50,
  });
  expect(startExploring(50, 100).checkedPrediction).toBe(true);
});

test("keeps 1,000 identities and reproduces the one-in-five counts", () => {
  const rare = crowdFor(frequenciesAt(demo, 1000));
  const totals = frequenciesAt(demo, 5);
  const common = crowdFor(totals);
  expect(common.map(({ id }) => id)).toEqual(rare.map(({ id }) => id));
  expect(common).toHaveLength(1000);
  expect(common.filter(({ has, positive }) => has && positive)).toHaveLength(
    180,
  );
  expect(common.filter(({ has, positive }) => !has && positive)).toHaveLength(
    72,
  );
  expect(totals.chanceGivenPositive).toEqual({
    numerator: 180,
    denominator: 252,
    proportion: 180 / 252,
  });
});

test("accepts fractional prevalence denominators and requires valid rates", () => {
  expect(prevalenceExplorerSchema.safeParse(demo).success).toBe(true);
  expect(
    prevalenceExplorerSchema.safeParse({ ...demo, predictAt: 2.5 }).success,
  ).toBe(true);
  expect(prevalenceScale(2.5)).toContain(2.5);
  expect(
    prevalenceExplorerSchema.safeParse({ ...demo, predictAt: 1 }).success,
  ).toBe(false);
  expect(
    prevalenceExplorerSchema.safeParse({ ...demo, sensitivity: 1.1 }).success,
  ).toBe(false);
});

test("uses fractional denominators and small crowd changes near the common end", () => {
  const scale = prevalenceScale(5);
  const common = denominatorAt(scale, 100);
  const previous = denominatorAt(scale, 100 - prevalenceStep);
  expect(common).toBe(2);
  expect(previous).toBeGreaterThan(2);
  expect(previous).toBeLessThan(2.05);
  expect(frequenciesAt(demo, previous).withCondition).toBe(492);
  expect(frequenciesAt(demo, common).withCondition).toBe(500);
});
