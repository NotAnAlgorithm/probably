import type { QuickCheckConfig } from "./schema";

export const quickCheckDemo: QuickCheckConfig = {
  mode: "pre",
  items: [
    {
      id: "gamblers-fallacy",
      prompt:
        "After four heads in a row, what is the chance the next fair flip is heads?",
      options: [
        { id: "half", label: "50%" },
        { id: "less", label: "Less than 50%" },
      ],
      answer: "half",
    },
  ],
};
