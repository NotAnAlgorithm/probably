import type { Lesson } from "../../engine/types";
import { probabilityOfRunAtLeast } from "../../lib/prob/coin";
import { authoredStreakRounds } from "./streaksFakes";

const flipCount = 30;
const streakGoal = 4;
const chanceOfFour = Math.round(
  100 * probabilityOfRunAtLeast(flipCount, streakGoal),
);
const chanceOfFive = Math.round(
  100 * probabilityOfRunAtLeast(flipCount, streakGoal + 1),
);
const longerStreak = `A streak of five or more shows up in about ${chanceOfFive}% of 30-flip sequences.`;

export const streaksLesson: Lesson = {
  slug: "streaks",
  title: "Streaks happen",
  hook: "You flip a coin five times and get heads every time.",
  intro:
    "Could that happen with a fair coin? Write a sequence of flips, then compare it with simulated ones.",
  minutes: 10,
  seed: 308,
  misconceptions: ["streaks-are-rare", "gamblers-fallacy"],
  steps: [
    {
      kind: "widget",
      id: "sequence",
      phase: "commit",
      prompt: "Write 30 flips that look fair to you",
      widget: { type: "sequence-builder", config: { length: flipCount } },
    },
    {
      kind: "widget",
      id: "prediction",
      phase: "commit",
      prompt: "What would a real coin do?",
      stage: false,
      widget: {
        type: "predict-slider",
        config: {
          label: "Chance of four or more of the same side in a row",
          description:
            "Imagine flipping a fair coin 30 times. Count a streak of either heads or tails, anywhere in those flips.",
          confidenceHint:
            "You’ll see how sure you were beside the calculated odds.",
          min: 0,
          max: 100,
          step: 1,
          unit: "%",
        },
      },
    },
    {
      kind: "widget",
      id: "simulate",
      phase: "simulate",
      prompt: "Look across 1,000 simulated sequences",
      widget: {
        type: "simulation-histogram",
        config: {
          simulation: "longest-run",
          runs: 1000,
          params: { length: flipCount },
          markFrom: "sequence",
          threshold: streakGoal,
        },
      },
    },
    {
      kind: "widget",
      id: "reveal",
      phase: "reconcile",
      prompt: "Compare your guess with the long-run odds",
      stage: false,
      widget: {
        type: "reveal-compare",
        config: {
          mode: "numeric",
          predictionFrom: "prediction",
          min: 0,
          max: 100,
          actual: chanceOfFour,
          unit: "%",
          feedback: [
            {
              range: [0, 74],
              misconception: "streaks-are-rare",
              message: `In 30 flips, a streak has many places to start. ${longerStreak}`,
            },
            {
              range: [75, 100],
              message: `${longerStreak} The simulated count can vary from run to run.`,
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "fake",
      phase: "explore",
      prompt: "Spot the fake",
      widget: {
        type: "spot-the-fake",
        config: { rounds: authoredStreakRounds },
      },
    },
    {
      kind: "widget",
      id: "explain",
      phase: "explain",
      prompt: "Why do streaks happen?",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label: "What explains the streaks in a long sequence of fair flips?",
          options: [
            {
              id: "many-starts",
              label: "There are many places for a streak to start.",
              correct: true,
              feedback:
                "One spot might miss, but a long sequence gives the same side many chances to repeat.",
            },
            {
              id: "even-out",
              label:
                "The coin evens things out by making tails more likely after several heads.",
              correct: false,
              misconception: "gamblers-fallacy",
              feedback:
                "Even after several heads, the chance of tails on the next fair flip is still 50%.",
            },
            {
              id: "rare",
              label: "Long streaks are a sign that the coin is biased.",
              correct: false,
              misconception: "streaks-are-rare",
              feedback:
                "A fair coin can land on the same side several times in a row just by chance.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "roulette",
      phase: "transfer",
      prompt: "Question 1 of 2. Five reds in a row",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "A roulette wheel has landed on red five times in a row. Each spin is independent. Compared with before the streak, how likely is red on the next spin?",
          options: [
            {
              id: "more",
              label: "More likely.",
              correct: false,
              misconception: "gamblers-fallacy",
              feedback:
                "The earlier spins give the wheel no extra chance of landing on red.",
            },
            {
              id: "same",
              label: "Just as likely.",
              correct: true,
              feedback:
                "The wheel has the same chance of landing on red on each spin.",
            },
            {
              id: "less",
              label: "Less likely.",
              correct: false,
              misconception: "gamblers-fallacy",
              feedback:
                "A run of reds leaves the chances on the next independent spin unchanged.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "sales",
      phase: "transfer",
      prompt: "Question 2 of 2. Five days of rising sales",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "A product’s daily sales have risen five days in a row. What does that streak alone tell you about tomorrow?",
          options: [
            {
              id: "rise",
              label: "Sales are bound to rise again.",
              correct: false,
              feedback:
                "A promotion, a weekend or plain chance could produce a run. To make a forecast, look for what drove the sales.",
            },
            {
              id: "fall",
              label: "Sales are due for a drop.",
              correct: false,
              misconception: "gamblers-fallacy",
              feedback:
                "A trend can continue or end. A record of five increases leaves both possibilities open.",
            },
            {
              id: "unknown",
              label: "We need more information to tell.",
              correct: true,
              feedback:
                "A promotion or a change in demand could affect several days. That context would tell you more than the streak alone.",
            },
          ],
        },
      },
    },
  ],
  recap: [
    `About ${chanceOfFour} out of 100 batches of 30 fair flips have a streak of four or more.`,
    "The next fair flip still has a 50% chance of heads, however long the streak so far.",
    "When a streak seems to predict what comes next, ask what would link one outcome to the next.",
  ],
};
