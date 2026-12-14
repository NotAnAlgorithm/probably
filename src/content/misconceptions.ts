export const misconceptions = {
  "streaks-are-rare": {
    name: "Streaks are rare",
    correction:
      "Random sequences often contain several identical outcomes in a row.",
  },
  "gamblers-fallacy": {
    name: "The gambler’s fallacy",
    correction:
      "Earlier outcomes do not change the chances of the next independent outcome.",
  },
  "sample-size-ignored": {
    name: "Ignoring sample size",
    correction:
      "Proportions from smaller samples tend to vary more from one sample to the next.",
  },
  "grand-total-denominator": {
    name: "Using the grand total",
    correction:
      "Use the size of the group named in the question as the denominator.",
  },
  "inverse-conditional": {
    name: "Reversing the condition",
    correction:
      "The share of cases the test catches starts with people who have the condition. The chance after a positive starts with people who tested positive.",
  },
  "base-rate-neglect": {
    name: "Ignoring the base rate",
    correction:
      "When the condition is rare, false positives can outnumber true positives even if the test usually gets it right.",
  },
} as const;

export type MisconceptionId = keyof typeof misconceptions;
export type MisconceptionFeedback = { name: string; correction: string };

export function isMisconceptionId(value: string): value is MisconceptionId {
  return Object.hasOwn(misconceptions, value);
}
