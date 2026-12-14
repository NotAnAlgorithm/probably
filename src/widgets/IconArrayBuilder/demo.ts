import type { BuilderConfig } from "./schema";

export const iconArrayBuilderDemo: BuilderConfig = {
  n: 1000,
  labels: { has: "With the condition", positive: "Tested positive" },
  stages: [
    {
      attribute: "has",
      label: "Mark the 10 people with the condition",
      target: 10,
    },
    {
      attribute: "positive",
      label: "Mark the 9 positive tests in that group",
      target: 9,
      within: { attribute: "has", value: true },
    },
    {
      attribute: "positive",
      label: "Mark the 89 positive tests among the other people",
      target: 89,
      within: { attribute: "has", value: false },
      fillAfter: 5,
    },
  ],
};
