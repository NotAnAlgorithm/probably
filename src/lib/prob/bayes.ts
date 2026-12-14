import { ratioFromCounts } from "./ratio";
import { assertCount, assertProbability } from "./validation";

interface TestScenario {
  population: number;
  prevalence: number;
  sensitivity: number;
  falsePositiveRate: number;
}

interface TestCounts {
  withCondition: number;
  withoutCondition: number;
  truePositives: number;
  falsePositives: number;
}

/** Derives negative counts and the chance given a positive from whole-person counts. */
export function summarizeTestCounts(counts: TestCounts) {
  const { withCondition, withoutCondition, truePositives, falsePositives } =
    counts;
  for (const count of [
    withCondition,
    withoutCondition,
    truePositives,
    falsePositives,
  ])
    assertCount(count, "Test count");
  const population = withCondition + withoutCondition;
  assertCount(population, "Population");
  if (truePositives > withCondition || falsePositives > withoutCondition) {
    throw new RangeError("Positive counts must fit within their groups.");
  }

  const positiveTotal = truePositives + falsePositives;
  return {
    population,
    withCondition,
    withoutCondition,
    truePositives,
    falsePositives,
    falseNegatives: withCondition - truePositives,
    trueNegatives: withoutCondition - falsePositives,
    positiveTotal,
    chanceGivenPositive: ratioFromCounts(truePositives, positiveTotal),
  };
}

/** Converts a test scenario to whole-person counts and the chance given a positive. */
export function naturalFrequencies({
  population,
  prevalence,
  sensitivity,
  falsePositiveRate,
}: TestScenario) {
  assertCount(population, "Population");
  assertProbability(prevalence, "Prevalence");
  assertProbability(sensitivity, "Sensitivity");
  assertProbability(falsePositiveRate, "False-positive rate");

  const withCondition = Math.round(population * prevalence);
  const withoutCondition = population - withCondition;
  const truePositives = Math.round(withCondition * sensitivity);
  const falsePositives = Math.round(withoutCondition * falsePositiveRate);
  return summarizeTestCounts({
    withCondition,
    withoutCondition,
    truePositives,
    falsePositives,
  });
}
