import type { Lesson, WidgetConfig } from "../../engine/types";

type SampleConfig = Extract<
  WidgetConfig,
  { type: "sample-explorer" }
>["config"];
type ChoiceConfig = Extract<WidgetConfig, { type: "choice" }>["config"];

const hospitalYear = {
  groups: [
    { label: "Smaller hospital", n: 10, days: 365, p: 0.5 },
    { label: "Larger hospital", n: 100, days: 365, p: 0.5 },
  ],
  shareLabel: "Share of babies who are boys",
  threshold: 0.6,
} satisfies SampleConfig;

const hospitalChoices: ChoiceConfig["options"] = [
  { id: "smaller", label: "The smaller hospital", correct: true },
  {
    id: "larger",
    label: "The larger hospital",
    correct: false,
    misconception: "sample-size-ignored",
  },
  {
    id: "same",
    label: "About the same at both",
    correct: false,
    misconception: "sample-size-ignored",
  },
];
const longRun =
  "In this model, over many years the smaller hospital averages about 63 days above 60% per year and the larger hospital about 6.";

export const smallSamplesLesson: Lesson = {
  slug: "small-samples",
  title: "Small samples swing more",
  hook: "Two hospitals keep a daily tally of how many babies are boys.",
  intro:
    "One hospital has 10 births a day and the other has 100. In our model, each birth has an independent 50% chance of being a boy. Let’s see what changing the daily total does to the results.",
  minutes: 10,
  seed: 4812,
  misconceptions: ["sample-size-ignored"],
  steps: [
    {
      kind: "widget",
      id: "estimate",
      phase: "commit",
      prompt: "Make your guess",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "Over a year, which hospital would usually have more days when more than 60% of babies born are boys?",
          options: hospitalChoices,
          requireConfidence: true,
        },
      },
    },
    {
      kind: "widget",
      id: "simulate",
      phase: "simulate",
      prompt: "One simulated year",
      widget: {
        type: "sample-explorer",
        config: { ...hospitalYear, buildYear: true },
      },
    },
    {
      kind: "widget",
      id: "compare",
      phase: "reconcile",
      prompt: "Which hospital swings more?",
      stage: false,
      widget: {
        type: "reveal-compare",
        config: {
          mode: "choice",
          predictionFrom: "estimate",
          actual: "smaller",
          options: hospitalChoices.map(({ id, label }) => ({ id, label })),
          feedback: [
            {
              option: "smaller",
              message: `Seven boys out of ten births already clears 60%. ${longRun}`,
            },
            {
              option: "larger",
              misconception: "sample-size-ignored",
              message: `The question is about the share of births each day, so the total number of boys across the year is a different count. ${longRun}`,
            },
            {
              option: "same",
              misconception: "sample-size-ignored",
              message: `Both hospitals tend to hover around 50%, and the smaller one strays further from it. ${longRun}`,
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "explore",
      phase: "explore",
      prompt: "Change the number of births",
      widget: {
        type: "sample-explorer",
        config: {
          ...hospitalYear,
          groups: [
            { ...hospitalYear.groups[0], label: "Your simulated hospital" },
          ],
          slider: {
            min: 5,
            max: 500,
            label: "Births per day",
            prompt:
              "As the number of births rises, what happens to the spread of the daily percentages?",
            explanation:
              "Both plots come from a 50% chance for each birth. With more births in a day, there’s more room for the results to balance out, so more days land close to 50%.",
          },
        },
      },
    },
    {
      kind: "widget",
      id: "why",
      phase: "explain",
      prompt: "Why do small groups swing more?",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "What makes a few births have more effect on the smaller hospital’s daily percentage?",
          options: [
            {
              id: "share",
              label:
                "Each baby accounts for a larger share of that day’s births.",
              correct: true,
              feedback:
                "One baby is a tenth of 10 births and a hundredth of 100.",
            },
            {
              id: "chance",
              label: "Each baby has a greater chance of being a boy there.",
              correct: false,
              feedback:
                "In the model, every birth has the same 50% chance. The number of births changes how widely the daily percentages can swing.",
            },
            {
              id: "days",
              label: "The smaller hospital was tracked for fewer days.",
              correct: false,
              feedback:
                "Both plots show 365 days. What differs is how many births went into each day’s percentage.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "county",
      phase: "transfer",
      prompt: "Question 1 of 3. County rates",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "A report lists the counties with the highest and lowest cancer rates this year. Many counties at both ends have small populations. How could that happen even if the counties had similar underlying risks?",
          options: [
            {
              id: "swing",
              label:
                "A few cases can swing the rate much more in a small county.",
              correct: true,
              feedback:
                "Small populations can end up unusually high or unusually low in any given year.",
            },
            {
              id: "only-high",
              label: "Small populations tend to push rates up.",
              correct: false,
              feedback:
                "Rates from small populations can swing in either direction. That helps explain why small counties show up at both ends.",
            },
            {
              id: "population",
              label:
                "The more people a county has, the more extreme its rate will be.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "One extra case changes the rate by a smaller amount in a large population.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "restaurant",
      phase: "transfer",
      prompt: "Question 2 of 3. Restaurant reviews",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "One restaurant averages 5.0 stars from 3 reviews. Another averages 4.7 from 400. Which average could change more with a few new reviews?",
          options: [
            {
              id: "three",
              label: "The average from 3 reviews.",
              correct: true,
              feedback:
                "A few new reviews make up a much bigger share of the smaller set.",
            },
            {
              id: "four-hundred",
              label: "The average from 400 reviews.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "A few new reviews only make up a small fraction of 400.",
            },
            {
              id: "same",
              label: "Both averages could change by about the same amount.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "Add one 1-star review to the three 5-star reviews and the first average drops to 4.0. One review barely moves an average based on 400.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "school",
      phase: "transfer",
      prompt: "Question 3 of 3. School rankings",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "Several schools at the top of this year’s rankings had only a handful of pupils take the test. What’s worth checking before drawing conclusions about those schools?",
          options: [
            {
              id: "other-years",
              label: "Whether their results also hold up across other years.",
              correct: true,
              feedback:
                "With few pupils, an unusually strong or weak year can move the average a lot. More years give you more evidence.",
            },
            {
              id: "one-year",
              label: "Nothing else. This year’s results settle it.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "An extreme score in a small group is a good reason to check how it compares with other years.",
            },
            {
              id: "teaching",
              label:
                "Whether they are all small, since small schools must teach better.",
              correct: false,
              feedback:
                "A small school can land near the top by chance even when teaching quality is similar. The rankings alone cannot settle that.",
            },
          ],
        },
      },
    },
  ],
  recap: [
    "Daily percentages swing more at the hospital with fewer births, even with the same 50% chance for each birth.",
    "Small groups can land at either end of a ranking.",
    "When a rate looks surprisingly high or low, ask how many observations went into it.",
  ],
};
