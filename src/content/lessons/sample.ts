import type { Lesson } from "../../engine/types";

export const sampleLesson: Lesson = {
  slug: "sample",
  title: "Five heads in a row",
  hook: "You flip a fair coin five times. It lands heads every time.",
  minutes: 2,
  seed: 42,
  misconceptions: ["gamblers-fallacy"],
  steps: [
    {
      id: "guess",
      phase: "commit",
      kind: "widget",
      prompt: "What about the next flip?",
      widget: {
        type: "predict-slider",
        config: {
          label: "Chance of heads on the next flip",
          min: 0,
          max: 100,
          step: 1,
          unit: "%",
          confidenceHint:
            "Rate how sure you are about your estimate. On the next step, compare that rating with how close you got.",
        },
      },
    },
    {
      id: "compare",
      phase: "reconcile",
      kind: "widget",
      prompt: "How close were you?",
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
                "The coin is still fair. Tails has a 50% chance on the next flip.",
            },
            {
              range: [50, 50],
              message: "Heads and tails are equally likely on the next flip.",
            },
            {
              range: [51, 100],
              message:
                "The coin is still fair. Heads has a 50% chance on the next flip.",
            },
          ],
        },
      },
    },
    {
      id: "explain",
      phase: "explain",
      kind: "widget",
      prompt: "Why 50%?",
      widget: {
        type: "choice",
        config: {
          label: "Pick the explanation that fits.",
          options: [
            {
              id: "independent",
              label: "Each flip is independent.",
              correct: true,
              feedback: "The earlier flips have no effect on this one.",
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
    "Each fair flip starts with a 50% chance of heads.",
    "The chance stays the same after a streak.",
    "Next time you feel sure a streak is about to end, ask what changed the odds.",
  ],
};
