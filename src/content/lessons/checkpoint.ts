import { naturalFrequencies } from "../../lib/prob/bayes";
import type { Lesson, Step } from "../../engine/types";
import { shuffle } from "../../lib/prob/rng";
import type { ReviewItem } from "../../widgets/QuickCheck/schema";
import { quickCheckItems } from "../quickCheck";

const water = naturalFrequencies({
  population: 1000,
  prevalence: 0.01,
  sensitivity: 0.9,
  falsePositiveRate: 0.03,
});
const seed = 902;
const items: ReviewItem[] = [
  {
    id: "next-spin",
    type: "choice",
    pair: "gamblers-fallacy",
    prompt:
      "A fair spinner is half red and half blue. It lands on blue four times in a row. What’s the chance the next spin lands on red?",
    options: [
      { id: "higher", label: "More than 50%" },
      { id: "half", label: "50%" },
      { id: "lower", label: "Less than 50%" },
    ],
    answer: "half",
    explanation:
      "On each spin, red covers half the spinner. The earlier spins leave that chance unchanged.",
    revisit: {
      slug: "streaks",
      step: "explain",
      label: "Does this look random?",
    },
  },
  {
    id: "six-heads",
    type: "statement-set",
    prompt:
      "You find six heads in a row somewhere in 100 flips. That alone proves the sequence was made up.",
    options: [
      { id: "true", label: "Valid" },
      { id: "false", label: "Invalid" },
    ],
    answer: "false",
    explanation:
      "There are many places in 100 flips for a run of six to start. A fair coin can produce this pattern.",
    revisit: {
      slug: "streaks",
      step: "reveal",
      label: "Does this look random?",
    },
  },
  {
    id: "survey-sizes",
    type: "choice",
    pair: "sample-size-ignored",
    prompt:
      "Half the people in a town take the bus. Two surveys pick people at random, one asking 20 people and the other 200. Which survey is more likely to find that at least 65% take the bus?",
    options: [
      { id: "large", label: "The survey of 200 people" },
      { id: "equal", label: "They are equally likely" },
      { id: "small", label: "The survey of 20 people" },
    ],
    answer: "small",
    explanation:
      "Each person has more influence on the percentage in the smaller survey. That makes results far from the town’s 50% more common.",
    revisit: {
      slug: "small-samples",
      step: "compare",
      label: "A year at two hospitals",
    },
  },
  {
    id: "small-clubs",
    type: "choice",
    prompt:
      "You rank clubs by the percentage of members who volunteer. Why might small clubs appear near both the top and the bottom?",
    options: [
      {
        id: "variability",
        label:
          "A few volunteers can change the percentage more in a small club.",
      },
      {
        id: "high",
        label: "Small clubs tend to have more volunteers overall.",
      },
      {
        id: "error",
        label:
          "A small club’s percentage is likely to stay close to the average because it has fewer volunteers.",
      },
    ],
    answer: "variability",
    explanation:
      "In a small club, one volunteer can move the percentage a lot. That can put small clubs near either end of the ranking.",
    revisit: {
      slug: "small-samples",
      step: "explore",
      label: "A year at two hospitals",
    },
  },
  {
    id: "fragile-packages",
    type: "choice",
    pair: "grand-total-denominator",
    prompt:
      "Twelve damaged packages carried a fragile label. The warehouse shipped 300 packages, including 60 marked fragile. What share of the fragile packages arrived damaged?",
    options: [
      { id: "twenty", label: "20%" },
      { id: "four", label: "4%" },
      { id: "twelve", label: "12%" },
    ],
    answer: "twenty",
    explanation:
      "Start with the 60 fragile packages. Twelve of those 60 arrived damaged, so the share is 20%.",
    revisit: { slug: "out-of-whom", step: "table", label: "Out of whom?" },
  },
  {
    id: "daily-watering",
    type: "choice",
    pair: "inverse-conditional",
    prompt:
      "Of the 80 gardeners who grow tomatoes, 50 water their gardens every day. Another 10 gardeners water daily but don’t grow tomatoes. Of all the gardeners who water daily, about what percentage grow tomatoes?",
    options: [
      { id: "sixty-three", label: "63%" },
      { id: "eighty-three", label: "83%" },
      { id: "half", label: "50%" },
    ],
    answer: "eighty-three",
    explanation:
      "Start with everyone who waters daily. Fifty grow tomatoes and 10 don’t, so the answer is 50 out of 60.",
    revisit: { slug: "out-of-whom", step: "reconcile", label: "Out of whom?" },
  },
  {
    id: "water-alert",
    type: "choice",
    pair: "base-rate-neglect",
    prompt:
      "A sensor flags 3% of clean water samples and 90% of polluted ones. Of 1,000 samples, 10 are polluted. Round counts to whole samples. About what share of flagged samples contain the pollutant?",
    options: [
      { id: "ninety", label: "90%" },
      { id: "three", label: "3%" },
      { id: "twenty-three", label: "23%" },
    ],
    answer: "twenty-three",
    explanation:
      "The sensor flags 9 samples with the pollutant and about 30 without it. So about 9 out of 39 flags are for samples that contain it.",
    revisit: {
      slug: "positive-test",
      step: "reveal",
      label: "The positive test",
    },
  },
  {
    id: "two-lakes",
    type: "choice",
    prompt:
      "A sensor tests water from two lakes. Pollution is more common in Lake A. The sensor catches the same share of polluted samples and gives false alarms at the same rate in both lakes. Where is a flagged sample more likely to be polluted?",
    options: [
      { id: "b", label: "Lake B" },
      { id: "a", label: "Lake A" },
      { id: "same", label: "Both are equally likely" },
    ],
    answer: "a",
    explanation:
      "The sensor works the same way in both lakes. Because pollution is more common in Lake A, a larger share of its flagged samples contain the pollutant.",
    revisit: {
      slug: "positive-test",
      step: "explore",
      label: "The positive test",
    },
  },
];

export const checkpointItems = shuffle(items, seed);

const questionSteps = checkpointItems.map<Step>((item, index) => ({
  id: item.id,
  phase: "commit",
  kind: "widget",
  prompt: `Question ${index + 1} of ${checkpointItems.length}`,
  stage: false,
  widget:
    item.type === "choice"
      ? {
          type: "choice",
          config: {
            label: item.prompt,
            ...(item.id === "water-alert"
              ? {
                  counts: [
                    {
                      label: "Polluted samples flagged",
                      expected: water.truePositives,
                    },
                    {
                      label: "Clean samples flagged",
                      expected: water.falsePositives,
                    },
                    { label: "Total flagged", expected: water.positiveTotal },
                  ],
                }
              : {}),
            options: item.options.map((option) => ({
              ...option,
              correct: option.id === item.answer,
              feedback: item.explanation,
            })),
            requireConfidence: true,
            feedbackMode: "deferred",
          },
        }
      : {
          type: "statement-set",
          config: {
            statements: [
              {
                text: item.prompt,
                valid: item.answer === "true",
                explanation: item.explanation,
              },
            ],
            requireConfidence: true,
          },
        },
}));

export const checkpointLesson: Lesson = {
  slug: "checkpoint",
  title: "Checkpoint",
  progressLabels: {
    commit: "Questions",
    reconcile: "Review",
    explain: "Confidence",
    transfer: "Results",
  },
  hook: "Try the ideas from the course in eight new situations.",
  intro:
    "For each question, rate how likely you are to have the whole answer right, including any counts. You’ll review all eight answers at the end.",
  minutes: 10,
  seed,
  misconceptions: [
    "streaks-are-rare",
    "gamblers-fallacy",
    "sample-size-ignored",
    "grand-total-denominator",
    "inverse-conditional",
    "base-rate-neglect",
  ],
  steps: [
    ...questionSteps,
    {
      id: "review",
      phase: "reconcile",
      kind: "widget",
      prompt: "Review your answers",
      stage: false,
      widget: {
        type: "quick-check",
        config: { mode: "post", view: "review", items: checkpointItems },
      },
    },
    {
      id: "calibration",
      phase: "explain",
      kind: "widget",
      prompt: "How did your confidence compare with your accuracy?",
      stage: false,
      widget: {
        type: "calibration-summary",
        config: { resultsFrom: checkpointItems.map(({ id }) => id) },
      },
    },
    {
      id: "comparison",
      phase: "transfer",
      kind: "widget",
      prompt: "Before and after",
      stage: false,
      widget: {
        type: "quick-check",
        config: {
          mode: "post",
          view: "comparison",
          items: checkpointItems,
          baselineItems: quickCheckItems,
        },
      },
    },
  ],
  recap: [
    "Name the group first. Then count the outcomes you care about within it.",
    "When a result looks extreme, ask how many observations it came from.",
    "Which answer surprised you most? Try explaining it without looking back.",
  ],
};
