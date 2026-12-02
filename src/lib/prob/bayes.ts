import { ratioFromCounts } from "./ratio";
import { assertCount, assertProbability } from "./validation";

interface TestScenario {
  population: number;
  prevalence: number;
  sensitivity: number;
  falsePositiveRate: number;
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
