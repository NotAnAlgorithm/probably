import type { Lesson } from "../engine/types";
import type { CheckItem } from "../widgets/QuickCheck/schema";

export const quickCheckItems: CheckItem[] = [
  {
    id: "gamblers-fallacy",
    prompt:
      "A fair coin lands tails five times. What is the chance the next flip is heads?",
    options: [
      { id: "higher", label: "More than 50%" },
      { id: "half", label: "50%" },
      { id: "lower", label: "Less than 50%" },
    ],
    answer: "half",
  },
  {
    id: "sample-size-ignored",
    prompt:
      "A bag holds equal numbers of blue and white beads. One person draws 10 times and another draws 100 times. Each puts the bead back after every draw. Who is more likely to get blue on at least 70% of their draws?",
    options: [
      { id: "smaller", label: "The person who draws 10 times" },
      { id: "larger", label: "The person who draws 100 times" },
      { id: "same", label: "Both are equally likely" },
    ],
    answer: "smaller",
  },
  {
    id: "grand-total-denominator",
    prompt:
      "Of 100 cyclists, 40 wore helmets. Ten of those 40 rode in the rain. What share of the helmet wearers rode in the rain?",
    options: [
      { id: "ten", label: "10%" },
      { id: "forty", label: "40%" },
      { id: "quarter", label: "25%" },
    ],
    answer: "quarter",
  },
  {
    id: "inverse-conditional",
    prompt:
      "Of 60 museum members, 30 visited this month. Another 10 visitors were nonmembers. What share of this month’s visitors were members?",
    options: [
      { id: "half", label: "50%" },
      { id: "three-quarters", label: "75%" },
      { id: "less", label: "Less than 50%" },
    ],
    answer: "three-quarters",
  },
  {
    id: "base-rate-neglect",
    prompt:
      "A factory makes 1,000 parts, and 20 are faulty. A sensor flags 90% of the faulty parts and 5% of the others. About what share of the flagged parts are faulty?",
    options: [
      { id: "ninety", label: "90%" },
      { id: "twenty-seven", label: "27%" },
      { id: "two", label: "2%" },
    ],
    answer: "twenty-seven",
  },
];

export const quickCheckLesson: Lesson = {
  slug: "quick-check",
  title: "Quick check",
  hook: "Give your best answer to each question, even if you’re unsure.",
  minutes: 3,
  seed: 29,
  misconceptions: quickCheckItems.map(({ id }) => id),
  steps: [
    {
      id: "baseline",
      kind: "widget",
      phase: "commit",
      stage: false,
      prompt: "What do you think?",
      widget: {
        type: "quick-check",
        config: { mode: "pre", items: quickCheckItems },
      },
    },
  ],
  recap: [
    "Your answers are saved in this browser.",
    "The checkpoint asks about the same ideas in new situations.",
    "Use this browser for the checkpoint to compare your answers.",
  ],
};
