import type { Lesson } from "../../engine/types";

export const sampleLesson: Lesson = {
  slug: "sample",
  title: "Sample lesson",
  hook: "A fair coin has just landed heads five times in a row.",
  minutes: 2,
  seed: 42,
  misconceptions: ["gamblers-fallacy"],
  steps: [
    {
      id: "guess",
      phase: "commit",
      kind: "widget",
      prompt: "Make a prediction",
      widget: {
        type: "predict-slider",
        config: {
          label: "Chance of heads on the next flip",
          min: 0,
          max: 100,
          step: 1,
          unit: "%",
        },
      },
    },
    {
      id: "compare",
      phase: "reconcile",
      kind: "widget",
      prompt: "Compare your guess",
      widget: {
        type: "reveal-compare",
        config: {
          mode: "numeric",
          predictionFrom: "guess",
          min: 0,
          max: 100,
          actual: 50,
          unit: "%",
          feedback: [
            {
              range: [0, 49],
              misconception: "gamblers-fallacy",
              message:
                "The earlier heads do not make tails more likely on the next flip.",
            },
            {
              range: [50, 50],
              message: "Heads and tails are equally likely on the next flip.",
            },
            {
              range: [51, 100],
              message:
                "A run of heads does not make another head more likely on the next flip.",
            },
          ],
        },
      },
    },
    {
      id: "explain",
      phase: "explain",
      kind: "widget",
      prompt: "Explain the result",
      widget: {
        type: "choice",
        config: {
          label: "Why is the chance of heads still 50%?",
          options: [
            {
              id: "independent",
              label: "The result of each flip is independent.",
              correct: true,
              feedback: "Each flip has the same chance of heads.",
            },
            {
              id: "due",
              label: "The coin is due for tails.",
              correct: false,
              misconception: "gamblers-fallacy",
            },
          ],
        },
      },
    },
  ],
  recap: [
    "Fair coin flips are independent.",
    "Heads and tails are equally likely on each flip.",
    "A streak tells you what happened on earlier flips.",
  ],
};
