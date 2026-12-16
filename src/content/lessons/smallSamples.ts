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
  title: "A year at two hospitals",
  hook: "Each day, two hospitals record what percentage of babies born there are boys.",
  intro:
    "One hospital has 10 births a day and the other has 100. In this model, each baby has a 50% chance of being a boy, independent of the other births.",
  minutes: 10,
  seed: 4812,
  misconceptions: ["sample-size-ignored"],
  steps: [
    {
      kind: "widget",
      id: "estimate",
      phase: "commit",
      prompt: "A year of daily counts",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "Mark each day when boys make up more than 60% of births. Which hospital would you expect to have more marked days by the end of the year?",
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
        config: {
          ...hospitalYear,
          buildYear: true,
          workedExample: {
            prompt:
              "Suppose half the babies born today at each hospital are boys. If one birth at each hospital changes from a girl to a boy, which percentage moves more?",
            action: "Change one birth at each hospital",
            counts: [
              [5, 6],
              [50, 51],
            ],
            explanation:
              "Six boys out of 10 is exactly 60%, so that day doesn’t count. To get above 60%, the smaller hospital needs at least 7 boys and the larger one needs at least 61.",
          },
        },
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
              message: `One birth changes the daily share by 10 percentage points at the smaller hospital and just 1 point at the larger one. ${longRun}`,
            },
            {
              option: "larger",
              misconception: "sample-size-ignored",
              message: `The larger hospital usually records more boys in total, but a single birth moves its daily percentage much less. ${longRun}`,
            },
            {
              option: "same",
              misconception: "sample-size-ignored",
              message: `Both hospitals average about 50% boys, but the smaller hospital’s daily percentages vary more. ${longRun}`,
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
            sizes: [10, 50, 100, 500],
            prompt:
              "As the number of births rises, what happens to the spread of the daily percentages?",
            explanation:
              "Compare 10 births a day with 100. Small changes in group size can give uneven results because only certain percentages are possible with whole numbers of births.",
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
            "In a class of 8 and a class of 40, half the students have their hands up. One more student in each class raises a hand. How many percentage points does each share rise?",
          options: [
            {
              id: "chance",
              label:
                "2.5 points in the class of 8 and 12.5 points in the class of 40.",
              correct: false,
              feedback:
                "In the smaller class, the count rises from 4 to 5 out of 8. That takes the share from 50% to 62.5%.",
            },
            {
              id: "share",
              label:
                "12.5 points in the class of 8 and 2.5 points in the class of 40.",
              correct: true,
              feedback:
                "One student is 1 out of 8 in the small class and 1 out of 40 in the large one. So the same change in count moves the smaller class’s percentage five times as far.",
            },
            {
              id: "days",
              label: "The same number of points in both classes.",
              correct: false,
              feedback:
                "The count goes up by one in each room. Each class starts with a different total, so one student moves the percentages by different amounts.",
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
            {
              id: "swing",
              label:
                "A few cases can swing the rate much more in a small county.",
              correct: true,
              feedback:
                "Small populations can end up unusually high or unusually low in any given year.",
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
            "One restaurant averages 5.0 stars from 3 reviews. Another averages 4.7 from 400. If each restaurant gets one new 1-star review, which average drops more?",
          options: [
            {
              id: "three",
              label: "The average from 3 reviews.",
              correct: true,
              feedback:
                "The new review makes up a quarter of the first restaurant’s ratings and just 1 out of 401 at the second.",
            },
            {
              id: "four-hundred",
              label: "The average from 400 reviews.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "The new rating is just 1 of 401 reviews. It has much less influence than 1 out of 4.",
            },
            {
              id: "same",
              label: "Both averages drop by about the same amount.",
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
            "At several top-ranked schools, only a few students took this year’s test. Which comparison best tells you whether these schools consistently score well?",
          options: [
            {
              id: "one-year",
              label: "Compare the two highest scores this year.",
              correct: false,
              misconception: "sample-size-ignored",
              feedback:
                "Even a wide gap between first and second place tells you about only one year.",
            },
            {
              id: "other-years",
              label: "Compare each school’s results across several years.",
              correct: true,
              feedback:
                "With few pupils, an unusually strong or weak year can move the average a lot. More years give you more evidence.",
            },
            {
              id: "teaching",
              label: "Compare the class sizes of this year’s top schools.",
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
    "Changing one outcome moves a percentage more in a small group.",
    "That extra variation can put small groups at either end of a ranking.",
    "When a rate looks surprisingly high or low, ask how many observations went into it.",
  ],
};
