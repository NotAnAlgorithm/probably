import { expect, test } from "vitest";
import { prevalenceExplorerDemo as demo } from "./demo";
import {
  crowdFor,
  exploreAt,
  frequenciesAt,
  prevalenceScale,
  startExploring,
} from "./logic";
import { prevalenceExplorerSchema } from "./schema";

test("includes the endpoints, baseline and exact prediction target in increasing prevalence order", () => {
  const stops = prevalenceScale(83);
  expect(stops[0]).toBe(1000);
  expect(stops.at(-1)).toBe(2);
  expect(stops).toContain(100);
  expect(stops).toContain(83);
  expect(prevalenceScale(5)[85]).toBe(5);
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
  expect(exploreAt(state, scale.indexOf(6), scale, 5).checkedPrediction).toBe(
    false,
  );
  const checked = exploreAt(state, 85, scale, 5);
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

test("requires a whole-number prevalence denominator and valid rates", () => {
  expect(prevalenceExplorerSchema.safeParse(demo).success).toBe(true);
  expect(
    prevalenceExplorerSchema.safeParse({ ...demo, predictAt: 1 }).success,
  ).toBe(false);
  expect(
    prevalenceExplorerSchema.safeParse({ ...demo, sensitivity: 1.1 }).success,
  ).toBe(false);
});
