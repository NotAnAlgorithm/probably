import { naturalFrequencies } from "../../lib/prob/bayes";
import type { FrequencyTreeConfig } from "./schema";

const { withCondition, withoutCondition, truePositives, falsePositives } =
  naturalFrequencies({
    population: 1000,
    prevalence: 0.01,
    sensitivity: 0.9,
    falsePositiveRate: 0.09,
  });

export const frequencyTreeDemo: FrequencyTreeConfig = {
  labels: {
    population: "people tested",
    withCondition: "With the condition",
    withoutCondition: "Without the condition",
    positive: "Tested positive",
    negative: "Tested negative",
  },
  expected: { withCondition, withoutCondition, truePositives, falsePositives },
};
