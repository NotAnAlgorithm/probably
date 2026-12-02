import type { ChoiceConfig } from "./schema";

export const choiceDemo: ChoiceConfig = {
  label:
    "A fair coin lands heads five times. What is the chance of heads on the next flip?",
  requireConfidence: true,
  options: [
    {
      id: "half",
      label: "50%",
      correct: true,
      feedback: "Each fair flip has the same chance of heads.",
    },
    {
      id: "lower",
      label: "Less than 50%",
      correct: false,
      misconception: "gamblers-fallacy",
    },
  ],
};
