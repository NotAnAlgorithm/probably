import { openingPrediction } from "../landing";
import type { Lesson, WidgetConfig } from "../../engine/types";
import { naturalFrequencies } from "../../lib/prob/bayes";

import { positiveTestExample as example } from "../positiveTestExample";

const { withCondition, withoutCondition, truePositives, falsePositives } =
  naturalFrequencies(example);
const { conditionName } = example;
const startingPrevalence =
  "1 in 100 have Luma. Positive results occur in 90% with Luma and 9% without.";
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
  counts: [
    {
      label: "Positive results among 980 nonusers",
      expected: workplace.falsePositives,
      hint: "Take 5% of the 980 workers who don’t use the drug.",
    },
    {
      label: "All positive results",
      expected: workplace.positiveTotal,
      hint: "Add the false alarms to the 19 positive results among users.",
    },
  ],
  label:
    "A workplace tests 1,000 workers, and 20 of them use a certain drug. The test is positive for 95% of workers who use it and 5% of workers who don’t. That gives 19 positives among users. Of the workers who test positive, about what percentage use the drug?",
  options: [
    {
      id: "twenty-eight",
      label: "28%",
      correct: true,
      feedback:
        "The positive results include 19 workers who use the drug and 49 who don’t.",
    },
    {
      id: "complement",
      label: "72%",
      correct: false,
      feedback:
        "Of the 68 positive results, 49 were false alarms. The question asks about the other 19 workers.",
    },
    {
      id: "two",
      label: "2%",
      correct: false,
      feedback:
        "That’s the share of all workers who use the drug. Start with the workers who tested positive.",
    },
    {
      id: "ninety-five",
      label: "95%",
      correct: false,
      misconception: "inverse-conditional",
      feedback:
        "Of the 20 workers who use the drug, 19 test positive. The question asks how many of the 68 workers who tested positive use the drug.",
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
  counts: [
    {
      label: "Flagged spam",
      expected: spam.truePositives,
      hint: "Apply the 90% rate to the 100 spam messages.",
    },
    {
      label: "Flagged ordinary emails",
      expected: spam.falsePositives,
      hint: "Apply the false alarm rate to the 900 ordinary messages.",
    },
    {
      label: "All flagged emails",
      expected: spam.positiveTotal,
      hint: "Include both kinds of flagged email.",
    },
  ],
  label:
    "An inbox has 1,000 emails, and 100 are spam. A filter flags 90% of the spam and 5% of the other emails. About what percentage of the flagged emails are spam?",
  options: [
    {
      id: "ninety",
      label: "90%",
      correct: false,
      misconception: "inverse-conditional",
      feedback:
        "The filter catches 90% of spam, and it also flags some ordinary emails. Both belong in the flagged group.",
    },
    {
      id: "ten",
      label: "10%",
      correct: false,
      feedback:
        "10% of the whole inbox is spam. Count just the emails the filter flagged to find the percentage you need.",
    },
    {
      id: "sixty-seven",
      label: "67%",
      correct: true,
      feedback: "The filter flags 90 spam emails and 45 other emails.",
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
  reasoning: {
    prompt:
      "A headline says a blood test detects 80% of cases of a rare cancer. Is that enough to tell how likely someone with a positive result is to have the cancer?",
    answers: [
      {
        label: "Yes, the test catches 80% of cases.",
        correct: false,
        feedback:
          "That starts with known cases. A positive result could also be a false alarm.",
      },
      {
        label: "I only need the false alarm rate.",
        correct: false,
        feedback: "How many people does that rate apply to?",
      },
      {
        label: "I need the false alarm rate and how common the cancer is.",
        correct: true,
        feedback: "Now use the two missing facts from the full report.",
      },
    ],
  },
  label:
    "The full story says 5 out of 1,000 people tested have this cancer. The test is positive for 80% of people with the cancer and 1% of people without it. Of the people who test positive, about what percentage have it?",
  options: [
    {
      id: "one",
      label: "1%",
      correct: false,
      feedback:
        "The 1% tells you how often people without the cancer test positive. The question asks you to start with everyone who tested positive.",
    },
    {
      id: "twenty-nine",
      label: "29%",
      correct: true,
      feedback:
        "About 10 people without the cancer test positive, along with 4 people who have it.",
    },
    {
      id: "eighty",
      label: "80%",
      correct: false,
      misconception: "base-rate-neglect",
      feedback:
        "The test catches 4 of the 5 cases. With 995 people who don’t have the cancer, even a 1% false-positive rate adds about 10 more positive results.",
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
  hook: "Your friend gets a positive result on a routine test for Luma, a made-up condition.",
  intro: "She’s one of 1,000 people who took the same test.",
  minutes: 12,
  seed: 487,
  misconceptions: ["base-rate-neglect", "inverse-conditional"],
  steps: [
    {
      id: "estimate",
      phase: "commit",
      kind: "widget",
      prompt: "A positive result",
      stage: false,
      widget: {
        type: "predict-slider",
        config: openingPrediction,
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
              label: "How many of the 1,000 people have Luma?",
              hints: [
                "Start with everyone screened. Each dot represents one person.",
                "At a rate of 1 in 100, how many cases would you expect in 1,000 people?",
                "Divide 1,000 by 100 to get 10. Mark those 10 people.",
              ],
              target: withCondition,
            },
            {
              attribute: "positive",
              label: "Of those with Luma, how many test positive?",
              hints: [
                "Work with the group you just marked.",
                "The test catches 90% of that group.",
                "90% of 10 is 9. Mark 9 positive results.",
              ],
              target: truePositives,
              within: { attribute: "has", value: true },
            },
            {
              attribute: "positive",
              label:
                "How many people without Luma test positive? Round to the nearest person.",
              hints: [
                "Start with 1,000 people and subtract the number who have Luma.",
                "Of the 990 people without Luma, 9% test positive. These results are false alarms.",
                "9% of 990 is 89.1. Mark 89 people or use Fill the rest after five marks.",
              ],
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
          question: {
            prompt:
              "Which two counts do you add to get everyone who tested positive?",
            answers: [
              {
                label: "10 and 990",
                correct: false,
                feedback:
                  "Those groups include people with negative tests. Look for the positive results in each.",
              },
              {
                label: "9 and 89",
                correct: true,
                feedback:
                  "Both groups tested positive. Now look for the people with Luma among them.",
              },
              {
                label: "9 and 1",
                correct: false,
                feedback:
                  "Those are all the people with Luma. Who else could test positive?",
              },
            ],
          },
          labels,
          conditionName,
          feedback: [
            {
              range: [85, 95],
              misconception: "base-rate-neglect",
              message:
                "The test caught 9 of the 10 people with Luma. Your friend is among the 98 people who tested positive, and 89 of them don’t have Luma.",
            },
          ],
        },
      },
    },
    {
      id: "tree",
      phase: "explain",
      kind: "widget",
      prompt: "Where did the 98 positive results come from?",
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
          question: {
            prompt:
              "Imagine a different test that still catches 90% of cases but gives false alarms for only 5% of people without Luma. Which branch would have fewer positive results?",
            answers: [
              {
                label: "With Luma",
                correct: false,
                feedback:
                  "The test still catches 9 of the 10 cases. Which group gets fewer false alarms?",
              },
              {
                label: "Without Luma",
                correct: true,
                feedback:
                  "Only the results for people without Luma change. Fewer false alarms make the positive group smaller.",
              },
              {
                label: "Both branches",
                correct: false,
                feedback:
                  "The number of cases and the share detected stay the same. Find the rate that changed.",
              },
            ],
          },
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
      prompt: "Back to your friend’s result",
      reference: startingPrevalence,
      stage: false,
      widget: {
        type: "choice",
        config: {
          label: "Which explanation fits the original test results?",
          options: [
            {
              id: "sensitivity",
              label:
                "The test catches 90% of cases, so someone who tests positive has a 90% chance of having Luma.",
              correct: false,
              misconception: "inverse-conditional",
            },
            {
              id: "rare",
              label:
                "The group without Luma was so large that false alarms outnumbered the cases the test caught.",
              correct: true,
              feedback:
                "Of the 990 people without Luma, about 89 tested positive. Just 9 of the 98 positive results came from people with Luma.",
            },
            {
              id: "few",
              label: "A 9% false-positive rate is too small to matter.",
              correct: false,
              misconception: "base-rate-neglect",
              feedback: "Even 9% of 990 people gives about 89 false alarms.",
            },
            {
              id: "everyone",
              label:
                "We should divide the 9 cases by all 1,000 people who took the test.",
              correct: false,
              feedback:
                "Your friend’s result is positive, so look only at the 98 people with a positive result.",
            },
          ],
        },
      },
    },
    {
      id: "explore",
      phase: "explore",
      kind: "widget",
      prompt: "Same test, different population",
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
      prompt: "Question 1 of 3. A workplace drug test",
      stage: false,
      widget: { type: "choice", config: workplaceQuestion },
    },
    {
      id: "spam",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 2 of 3. A spam filter",
      stage: false,
      widget: { type: "choice", config: spamQuestion },
    },
    {
      id: "blood-test",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 3 of 3. A headline about a blood test",
      stage: false,
      widget: { type: "choice", config: bloodTestQuestion },
    },
  ],
  recap: [
    "Split the population into people with and without the condition.",
    "Count the positive results in each group. Add them to get everyone who tested positive.",
    "Of everyone who tested positive, what share had the condition?",
  ],
};
