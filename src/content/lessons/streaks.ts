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
const predictionQuestion =
  "In 30 fair flips, what’s the chance of getting the same side four or more times in a row?";
const predictionLabel = "Chance of a streak of at least four in 30 fair flips";

export const streaksLesson: Lesson = {
  slug: "streaks",
  title: "Does this look random?",
  hook: "You flip a fair coin five times and get five heads.",
  intro:
    "Would five heads in a row surprise you as much if you spotted them somewhere in 30 flips?",
  minutes: 10,
  seed: 308,
  misconceptions: ["streaks-are-rare", "gamblers-fallacy"],
  steps: [
    {
      kind: "widget",
      id: "sequence",
      phase: "commit",
      prompt: "Make up 30 flips that look random to you",
      widget: { type: "sequence-builder", config: { length: flipCount } },
    },
    {
      kind: "widget",
      id: "prediction",
      phase: "commit",
      prompt: predictionQuestion,
      stage: false,
      widget: {
        type: "predict-slider",
        config: {
          label: predictionLabel,
          description:
            "Count a streak of heads or tails anywhere in the sequence, even if it lasts longer than four flips.",
          confidenceHint:
            "You’ll compare your estimate with the result after the simulation.",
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
      prompt: "Simulate 30 flips at a time",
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
      prompt: "How close was your estimate?",
      stage: false,
      widget: {
        type: "reveal-compare",
        config: {
          mode: "numeric",
          label: predictionLabel,
          predictionFrom: "prediction",
          min: 0,
          max: 100,
          actual: chanceOfFour,
          unit: "%",
          feedback: [
            {
              range: [0, 74],
              misconception: "streaks-are-rare",
              message: `It’s unusual for the first four flips to match, but in 30 flips a streak of four can start in many places. ${longerStreak}`,
            },
            {
              range: [75, 100],
              message: `${longerStreak} The number you see in a simulation can vary each time you repeat it.`,
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "longest-streak-bar",
      phase: "reconcile",
      prompt: "Where does this trial count?",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "Suppose the longest streak in one trial was six. Does that trial count in the bar labeled 4, in the total for four or more, or in both?",
          options: [
            {
              id: "bar",
              label: "In the bar labeled 4 only.",
              correct: false,
              feedback:
                "This trial goes in the bar labeled 6. That bar is included in the total for four or more.",
            },
            {
              id: "total",
              label: "In the total for four or more only.",
              correct: true,
              feedback:
                "The bar labeled 6 counts this trial. It also contributes to the total for four or more.",
            },
            {
              id: "both",
              label: "In both.",
              correct: false,
              feedback:
                "The bar labeled 4 is for trials whose longest streak was exactly four. The total for four or more includes the bar labeled 6.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "fake",
      phase: "explore",
      prompt: "Find the simulated sequence",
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
                "Even if the first five flips don’t all come up heads, you might still find five heads in a row later on.",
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
              label: "A long streak means the coin favors one side.",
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
      id: "longer-sequence",
      phase: "transfer",
      prompt: "Question 1 of 3. Ten flips or thirty?",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "You want at least four heads in a row somewhere in a sequence of fair flips. Are you more likely to see that in 10 flips or 30 flips?",
          options: [
            {
              id: "ten",
              label: "In 10 flips.",
              correct: false,
              feedback:
                "Imagine keeping the first 10 flips and adding 20 more. A streak you already found still counts, and you have more chances to find one.",
            },
            {
              id: "same",
              label: "Equally likely in either sequence.",
              correct: false,
              feedback:
                "The chance of heads on any one flip is the same. Having more flips gives you more places for four heads in a row.",
            },
            {
              id: "thirty",
              label: "In 30 flips.",
              correct: true,
              feedback:
                "Any streak from the first 10 flips still counts, and the extra 20 flips can produce a streak of their own.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "roulette",
      phase: "transfer",
      prompt: "Question 2 of 3. Five reds in a row",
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
                "An independent spin has no memory. What would have to change in the wheel for the earlier reds to affect it?",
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
      prompt: "Question 3 of 3. Five days of rising sales",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "A shop sold more coffee each day for five days. What can you conclude about tomorrow’s sales from that streak alone?",
          options: [
            {
              id: "rise",
              label:
                "Another increase is more likely because sales have been rising.",
              correct: false,
              feedback:
                "A promotion, a weekend or plain chance could produce a run. To make a forecast, look for what drove the sales.",
            },
            {
              id: "fall",
              label: "A drop becomes more likely as the run grows longer.",
              correct: false,
              misconception: "gamblers-fallacy",
              feedback:
                "A run of increases doesn’t make a drop due. A promotion could keep sales rising for several days.",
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
    `In about ${chanceOfFour} out of 100 sequences of 30 fair flips, the same side comes up at least four times in a row.`,
    "The next fair flip still has a 50% chance of heads, however long the streak so far.",
    "When a streak seems to predict what comes next, ask what would link one outcome to the next.",
  ],
};
