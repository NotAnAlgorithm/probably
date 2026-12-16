import type { Lesson, WidgetConfig } from "../../engine/types";
import { fromTable, type TwoWayCounts } from "../../lib/prob/conditional";

type Choice = Extract<WidgetConfig, { type: "choice" }>["config"];

const counts = [
  [160, 40],
  [120, 680],
] satisfies TwoWayCounts;
const table = fromTable(counts);
const ids = (start: number, count: number) =>
  Array.from({ length: count }, (_, offset) => start + offset);

const attributes = {
  has: ids(0, table.rowTotals[0]),
  positive: [...ids(0, counts[0][0]), ...ids(table.rowTotals[0], counts[1][0])],
};

const prediction: Choice = {
  label: "Which share was higher?",
  requireConfidence: true,
  options: [
    {
      id: "fever-among-flu",
      label: "Start with flu patients. The share with fever was higher.",
      correct: true,
    },
    {
      id: "flu-among-fever",
      label: "Start with patients with fever. The share with flu was higher.",
      correct: false,
      misconception: "inverse-conditional",
    },
    {
      id: "same",
      label: "The shares were the same.",
      correct: false,
      feedback: "The two groups are different sizes.",
    },
  ],
};

export const outOfWhomLesson: Lesson = {
  slug: "out-of-whom",
  title: "Out of whom?",
  hook: "A clinic records who has flu and who has a fever among 1,000 patients with a cough.",
  intro: `Of those patients, ${table.rowTotals[0]} had flu, ${table.columnTotals[0]} had a fever, and ${counts[0][0]} had both. You’ve seen how much the size of a group matters. Which group belongs under the fraction bar?`,
  minutes: 10,
  seed: 694,
  misconceptions: ["grand-total-denominator", "inverse-conditional"],
  steps: [
    {
      id: "guess",
      phase: "commit",
      kind: "widget",
      prompt: "Two questions about the same patients",
      stage: false,
      widget: { type: "choice", config: prediction },
    },
    {
      id: "table",
      phase: "build",
      kind: "widget",
      prompt: "Build the fractions to check your guess",
      widget: {
        type: "two-way-table",
        config: {
          caption: "The 1,000 patients with a cough",
          rows: ["With flu", "Without flu"],
          cols: ["With fever", "Without fever"],
          totalLabel: "All patients",
          counts,
          questions: [
            {
              prompt: "Of the patients with flu, what share had a fever?",
              group: "row-0",
              cell: [0, 0],
            },
            {
              prompt: "Of the patients with a fever, what share had flu?",
              group: "column-0",
              cell: [0, 0],
            },
            {
              prompt: "Of all the patients, what share had both flu and fever?",
              group: "all",
              cell: [0, 0],
            },
            {
              prompt: "Of the patients without flu, what share had a fever?",
              group: "row-1",
              cell: [1, 0],
            },
          ],
        },
      },
    },
    {
      id: "reconcile",
      phase: "reconcile",
      kind: "widget",
      prompt: "Which share was higher?",
      stage: false,
      widget: {
        type: "reveal-compare",
        config: {
          mode: "choice",
          predictionFrom: "guess",
          actual: "fever-among-flu",
          options: prediction.options.map(({ id, label }) => ({ id, label })),
          feedback: [
            {
              option: "fever-among-flu",
              message:
                "Of the 200 flu patients, 160 had a fever (80%). Those same 160 are part of a larger group of 280 patients with fever (about 57%).",
            },
            {
              option: "flu-among-fever",
              misconception: "inverse-conditional",
              message:
                "Both questions count the same 160 patients. The group with flu is smaller, so 160 out of 200 is a bigger share than 160 out of 280.",
            },
            {
              option: "same",
              misconception: "grand-total-denominator",
              message:
                "The same 160 people belong to both groups. Their shares would match if the groups were equally large, but here the totals are 200 and 280.",
            },
          ],
        },
      },
    },
    {
      id: "regroup",
      phase: "reconcile",
      kind: "widget",
      prompt: "See the groups change",
      widget: {
        type: "icon-array",
        config: {
          n: table.total,
          attributes,
          labels: { has: "With flu", positive: "With fever" },
          initialGroupBy: "has",
          groupBy: "positive",
          regroupLabel: "Group by fever",
        },
      },
    },
    {
      id: "judge",
      phase: "explain",
      kind: "widget",
      prompt: "Which statements fit the table?",
      stage: false,
      widget: {
        type: "statement-set",
        config: {
          statements: [
            {
              text: "80% of patients with a fever had flu.",
              valid: false,
              explanation:
                "Start with the 280 patients with fever. Of those, 160 had flu, which is about 57%.",
            },
            {
              text: "Most patients with a fever had flu.",
              valid: true,
              explanation: "160 out of 280 is a little more than half.",
            },
            {
              text: "16% of all the patients had both flu and a fever.",
              valid: true,
              explanation:
                "This statement starts with all 1,000 patients. Of those, 160 had both.",
            },
            {
              text: "A patient with a fever probably didn’t have flu.",
              valid: false,
              explanation:
                "In this group, 160 fever patients had flu and 120 didn’t. More than half had flu.",
            },
          ],
        },
      },
    },
    {
      id: "accidents",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 1 of 2. Driving close to home",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "A report says most crashes happen within five miles of home. Can you tell from that whether driving close to home carries a higher crash risk per mile?",
          options: [
            {
              id: "most",
              label:
                "Yes. Most crashes happen there, so the risk per mile must be higher.",
              correct: false,
              misconception: "inverse-conditional",
              feedback:
                "The report starts with crashes and counts where they happened. To work out the risk per mile, start with miles driven.",
            },
            {
              id: "distance",
              label:
                "You’d also need to know how many miles people drive near home and farther away.",
              correct: true,
              feedback:
                "Compare crashes per mile near home with crashes per mile farther away. A lot of driving near home could explain a lot of crashes there.",
            },
            {
              id: "short",
              label: "Short trips close to home must be safer per mile.",
              correct: false,
              feedback:
                "Trip length alone can’t tell you how often a crash happens per mile.",
            },
          ],
        },
      },
    },
    {
      id: "spam",
      phase: "transfer",
      kind: "widget",
      prompt: "Question 2 of 2. The word ‘free’",
      stage: false,
      widget: {
        type: "choice",
        config: {
          label:
            "Most spam emails in an inbox mention ‘free’. Which group would you start with to check whether most emails mentioning ‘free’ are spam?",
          options: [
            {
              id: "inbox",
              label: "All emails in the inbox",
              correct: false,
              misconception: "grand-total-denominator",
              feedback:
                "The question starts with the emails that mention ‘free’. Count the spam within that group.",
            },
            {
              id: "spam",
              label: "All spam emails",
              correct: false,
              misconception: "inverse-conditional",
              feedback:
                "Starting with spam tells you how often spam mentions ‘free’. The question starts with emails that mention ‘free’.",
            },
            {
              id: "free",
              label: "All emails that mention ‘free’",
              correct: true,
              feedback:
                "Use the number of emails mentioning ‘free’ as the denominator. Then count how many of those emails are spam.",
            },
          ],
        },
      },
    },
  ],
  recap: [
    "Read the question and name the group you’re counting out of.",
    "The same 160 patients were 80% of the flu group and about 57% of the fever group.",
    "When a test result is your clue, start with the people who got that result.",
  ],
};
