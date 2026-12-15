import { naturalFrequencies } from "../lib/prob/bayes";
import { positiveTestExample } from "./positiveTestExample";

const { conditionName, sensitivity, falsePositiveRate } = positiveTestExample;
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});
const number = new Intl.NumberFormat("en");

export const previewTotals = naturalFrequencies(positiveTestExample);
export const positiveTestPreview = {
  title: "What does a positive test tell you?",
  setup: `Your friend tests positive for ${conditionName}, a fictional condition. In a group of ${number.format(previewTotals.population)} people, ${previewTotals.withCondition} have it.`,
  rates: `The test comes back positive for ${percent.format(sensitivity)} of people with ${conditionName} and for ${percent.format(falsePositiveRate)} of people without it.`,
  question: `How likely is it that your friend has ${conditionName}?`,
  conditionLabel: `With ${conditionName}`,
  conditionName,
};
