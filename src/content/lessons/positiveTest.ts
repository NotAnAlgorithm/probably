import type { Lesson, WidgetConfig } from "../../engine/types";
import { naturalFrequencies } from "../../lib/prob/bayes";

const example = {
  population: 1000,
  prevalence: 0.01,
  sensitivity: 0.9,
  falsePositiveRate: 0.09,
};
const { withCondition, withoutCondition, truePositives, falsePositives } =
  naturalFrequencies(example);
const conditionName = "Luma";
const startingPrevalence = "1 in 100 people have Luma (10 out of 1,000).";
const labels = { has: "With Luma", positive: "Tested positive" };

type Choice = Extract<WidgetConfig, { type: "choice" }>["config"];

const workplace = naturalFrequencies({
  population: 1000,
  prevalence: 0.02,
  sensitivity: 0.95,
  falsePositiveRate: 0.05,
});
const spam = naturalFrequencies({
  population: 1000,
  prevalence: 0.1,
  sensitivity: 0.9,
  falsePositiveRate: 0.05,
});
const bloodTest = naturalFrequencies({
  population: 1000,
  prevalence: 0.005,
  sensitivity: 0.8,
  falsePositiveRate: 0.01,
});

const workplaceQuestion: Choice = {
  label:
    "Out of 1,000 workers, 20 use a drug. A test catches 95% of the workers who use it and flags 5% of the other workers. About what share of positive results come from workers who use the drug?",
  options: [
    {
      id: "two",
      label: "2%",
      correct: false,
      feedback:
        "That’s the share of all workers who use the drug. Start with the workers who tested positive.",
    },
    {
      id: "twenty-eight",
      label: "28%",
      correct: true,
      feedback: "There are 19 true positives and 49 false positives.",
    },
    {
      id: "ninety-five",
      label: "95%",
      correct: false,
      misconception: "inverse-conditional",
      feedback:
        "95% is the share of workers who use the drug that the test catches. Here you start with the positive results.",
    },
  ],
  answerCrowd: {
    positives: workplace.positiveTotal,
    matches: workplace.truePositives,
    matchLabel: "Uses the drug",
    positiveLabel: "Tested positive",
    caption: "workers who tested positive used the drug.",
  },
};

const spamQuestion: Choice = {
  label:
    "Out of 1,000 emails, 100 are spam. A filter catches 90% of spam and flags 5% of the other emails. About what share of flagged emails are spam?",
  options: [
    {
      id: "ten",
      label: "10%",
      correct: false,
      feedback:
        "That’s the share of the whole inbox. Start with the flagged emails.",
    },
    {
      id: "sixty-seven",
      label: "67%",
      correct: true,
      feedback: "The filter flags 90 spam emails and 45 other emails.",
    },
    {
      id: "ninety",
      label: "90%",
      correct: false,
      misconception: "inverse-conditional",
      feedback:
        "90% tells you what the filter catches when you start with spam. Here you start with everything it flagged.",
    },
  ],
  answerCrowd: {
    positives: spam.positiveTotal,
    matches: spam.truePositives,
    matchLabel: "Spam",
    positiveLabel: "Flagged",
    caption: "flagged emails were spam.",
  },
};

const bloodTestQuestion: Choice = {
  label:
    "Imagine a headline about a blood test for cancer. In this example, 5 out of 1,000 people have the cancer. The test catches 80% of cases and flags 1% of the other people. About what share of positive results come from people with the cancer?",
  options: [
    {
      id: "one",
      label: "1%",
      correct: false,
      feedback:
        "That’s the false-positive rate. Start with all the positive results, including the true positives.",
    },
    {
      id: "twenty-nine",
      label: "29%",
      correct: true,
      feedback:
        "About 10 people get a false positive, and 4 people with the cancer test positive.",
    },
    {
      id: "eighty",
      label: "80%",
      correct: false,
      misconception: "base-rate-neglect",
      feedback:
        "With only five cases in the whole crowd, false positives can make up most of the positive results.",
    },
  ],
  answerCrowd: {
    positives: bloodTest.positiveTotal,
    matches: bloodTest.truePositives,
    matchLabel: "With the cancer",
    positiveLabel: "Tested positive",
    caption: "people who tested positive had the cancer in this example.",
  },
};

export const positiveTestLesson: Lesson = {
  slug: "positive-test",
  title: "The positive test",
  hook: "Your friend tests positive for Luma, a fictional condition. What are the chances they have it?",
  minutes: 12,
  seed: 487,
  misconceptions: ["base-rate-neglect", "inverse-conditional"],
  steps: [
    {
      id: "estimate",
      phase: "commit",
      kind: "widget",
      prompt: "Make your guess",
      reference: startingPrevalence,
      widget: {
        type: "predict-slider",
        config: {
          label: "What is the chance your friend has Luma?",
          description:
            "The test catches 90% of people with Luma. It also flags 9% of people without Luma.",
          confidenceHint:
            "You’ll see your confidence alongside the answer after you build the crowd.",
          min: 0,
          max: 100,
          step: 1,
          unit: "%",
        },
      },
    },
    {
      id: "build",
      phase: "build",
      kind: "widget",
      prompt: "Try it with 1,000 people",
      reference: startingPrevalence,
      widget: {
        type: "icon-array-builder",
        config: {
          n: example.population,
          labels,
          stages: [
            {
              attribute: "has",
              label: "Mark the 10 people who have Luma",
              target: withCondition,
            },
            {
              attribute: "positive",
              label: "Mark the 9 positive tests in that group",
              target: truePositives,
              within: { attribute: "has", value: true },
            },
            {
              attribute: "positive",
              label: "Mark the 89 positive tests among the other 990 people",
              target: falsePositives,
              within: { attribute: "has", value: false },
              fillAfter: 5,
            },
          ],
        },
      },
    },
    {
      id: "reveal",
      phase: "reconcile",
      kind: "widget",
      prompt: "Start with the positive results",
      reference: startingPrevalence,
      widget: {
        type: "reveal-compare",
        config: {
          mode: "test-crowd",
          predictionFrom: "estimate",
          crowdFrom: "build",
          labels,
          conditionName,
          feedback: [
            {
              range: [85, 95],
              misconception: "base-rate-neglect",
              message:
                "The test catches 90% of people with Luma. Your friend is one of the people who tested positive. That group includes 89 people without Luma.",
            },
          ],
        },
      },
    },
    {
      id: "tree",
      phase: "explain",
      kind: "widget",
      prompt: "Put the counts in a tree",
      reference: startingPrevalence,
      widget: {
        type: "frequency-tree",
        config: {
          labels: {
            population: "people tested",
            withCondition: "With Luma",
            withoutCondition: "Without Luma",
            positive: "Tested positive",
            negative: "Tested negative",
          },
          conditionName,
          expected: {
            withCondition,
            withoutCondition,
            truePositives,
            falsePositives,
          },
        },
      },
    },
    {
      id: "why",
      phase: "explain",
      kind: "widget",
      prompt: "Why so few?",
      reference: startingPrevalence,
      widget: {
        type: "choice",
        config: {
          label: "Why do only about 9% of people who test positive have Luma?",
          options: [
            {
              id: "sensitivity",
              label:
                "The test catches 90% of cases, so the chance after a positive should be 90%.",
              correct: false,
              misconception: "inverse-conditional",
            },
            {
              id: "rare",
              label:
                "Luma is rare, so there are many more people who can get a false positive.",
              correct: true,
              feedback:
                "Out of 1,000 people, 990 could get a false positive. A 9% false-positive rate in that group gave us 89 false positives.",
            },
            {
              id: "few",
              label: "The false-positive rate is small enough to leave out.",
              correct: false,
              misconception: "base-rate-neglect",
              feedback:
                "Even 9% of a large group can add up to many positive results.",
            },
            {
              id: "everyone",
              label: "The denominator is all 1,000 people who took the test.",
              correct: false,
              feedback:
                "The question starts with a positive result. There are 98 people in that group.",
            },
          ],
        },
      },
    },
    {
      id: "explore",
      phase: "explore",
      kind: "widget",
      prompt: "What if Luma were more common?",
      widget: {
        type: "prevalence-explorer",
        config: {
          sensitivity: example.sensitivity,
          falsePositiveRate: example.falsePositiveRate,
          predictAt: 5,
          conditionName,
        },
      },
    },
    {
      id: "workplace",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 1 of 3 · A workplace drug test",
      widget: { type: "choice", config: workplaceQuestion },
    },
    {
      id: "spam",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 2 of 3 · A spam filter",
      widget: { type: "choice", config: spamQuestion },
    },
    {
      id: "blood-test",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 3 of 3 · A headline about a blood test",
      widget: { type: "choice", config: bloodTestQuestion },
    },
  ],
  recap: [
    "Start with everyone who tested positive. Of those 98 people, 9 had Luma.",
    "When 1 in 5 people had Luma, that share rose to about 71%. The test stayed the same.",
    "Try the same move with a spam filter. Of all the emails it flagged, how many were actually spam?",
  ],
};
