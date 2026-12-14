import { expect, test } from "vitest";
import { naturalFrequencies, summarizeTestCounts } from "./bayes";

test.each([
  {
    name: "the flagship test",
    prevalence: 0.01,
    sensitivity: 0.9,
    falsePositiveRate: 0.09,
    withCondition: 10,
    truePositives: 9,
    falsePositives: 89,
    positiveTotal: 98,
  },
  {
    name: "the one-in-five scenario",
    prevalence: 0.2,
    sensitivity: 0.9,
    falsePositiveRate: 0.09,
    withCondition: 200,
    truePositives: 180,
    falsePositives: 72,
    positiveTotal: 252,
  },
  {
    name: "the workplace drug test",
    prevalence: 0.02,
    sensitivity: 0.95,
    falsePositiveRate: 0.05,
    withCondition: 20,
    truePositives: 19,
    falsePositives: 49,
    positiveTotal: 68,
  },
  {
    name: "the cancer blood test",
    prevalence: 0.005,
    sensitivity: 0.8,
    falsePositiveRate: 0.01,
    withCondition: 5,
    truePositives: 4,
    falsePositives: 10,
    positiveTotal: 14,
  },
])(
  "reproduces the counts for $name",
  ({
    prevalence,
    sensitivity,
    falsePositiveRate,
    withCondition,
    truePositives,
    falsePositives,
    positiveTotal,
  }) => {
    const frequencies = naturalFrequencies({
      population: 1000,
      prevalence,
      sensitivity,
      falsePositiveRate,
    });

    expect(frequencies).toEqual({
      population: 1000,
      withCondition,
      withoutCondition: 1000 - withCondition,
      truePositives,
      falsePositives,
      falseNegatives: withCondition - truePositives,
      trueNegatives: 1000 - withCondition - falsePositives,
      positiveTotal,
      chanceGivenPositive: {
        numerator: truePositives,
        denominator: positiveTotal,
        proportion: truePositives / positiveTotal,
      },
    });
  },
);

test("rounds the condition groups before marking positive results", () => {
  const frequencies = naturalFrequencies({
    population: 1000,
    prevalence: 0.0016,
    sensitivity: 0.9,
    falsePositiveRate: 0.09,
  });

  expect(frequencies.withCondition).toBe(2);
  expect(frequencies.withoutCondition).toBe(998);
  expect(frequencies.truePositives).toBe(2);
  expect(frequencies.falsePositives).toBe(90);
  expect(frequencies.chanceGivenPositive).toEqual({
    numerator: 2,
    denominator: 92,
    proportion: 2 / 92,
  });
});

test("reports an undefined chance when the rounded crowd has zero positives", () => {
  const frequencies = naturalFrequencies({
    population: 1000,
    prevalence: 0,
    sensitivity: 1,
    falsePositiveRate: 0,
  });

  expect(frequencies.trueNegatives).toBe(1000);
  expect(frequencies.chanceGivenPositive).toEqual({
    numerator: 0,
    denominator: 0,
    proportion: null,
  });
});

test("rejects fractional populations and out-of-range test rates", () => {
  const scenario = {
    population: 1000,
    prevalence: 0.2,
    sensitivity: 0.9,
    falsePositiveRate: 0.09,
  };

  expect(() => naturalFrequencies({ ...scenario, population: 1.5 })).toThrow(
    RangeError,
  );
  expect(() => naturalFrequencies({ ...scenario, prevalence: -0.1 })).toThrow(
    RangeError,
  );
  expect(() => naturalFrequencies({ ...scenario, sensitivity: 1.1 })).toThrow(
    RangeError,
  );
  expect(() =>
    naturalFrequencies({ ...scenario, falsePositiveRate: NaN }),
  ).toThrow(RangeError);
});

test("derives the complete frequency tree from the four entered counts", () => {
  const counts = {
    withCondition: 10,
    withoutCondition: 990,
    truePositives: 9,
    falsePositives: 89,
  };
  expect(summarizeTestCounts(counts)).toMatchObject({
    population: 1000,
    falseNegatives: 1,
    trueNegatives: 901,
    positiveTotal: 98,
    chanceGivenPositive: { numerator: 9, denominator: 98, proportion: 9 / 98 },
  });
  expect(() => summarizeTestCounts({ ...counts, truePositives: 11 })).toThrow(
    RangeError,
  );
});
