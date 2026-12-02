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
    correction: "Switching which group you start with can change the answer.",
  },
  "base-rate-neglect": {
    name: "Ignoring the base rate",
    correction:
      "The chance after a positive test also depends on how common the condition is.",
  },
} as const;

export type MisconceptionId = keyof typeof misconceptions;
export type MisconceptionFeedback = { name: string; correction: string };

export function isMisconceptionId(value: string): value is MisconceptionId {
  return Object.hasOwn(misconceptions, value);
}
