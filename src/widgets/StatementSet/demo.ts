import type { StatementSetConfig } from "./schema";

export const statementDemo: StatementSetConfig = {
  statements: [
    {
      text: "A fair coin can land heads five times in a row.",
      valid: true,
      explanation: "Runs of the same outcome occur in fair sequences.",
    },
    {
      text: "Five heads makes tails more likely on the next fair flip.",
      valid: false,
      explanation: "Independent flips keep the same chance of each side.",
    },
  ],
};
