import type { SpotTheFakeConfig } from "./schema";

export const spotTheFakeDemo = {
  rounds: [
    {
      fake: "HTHTTHTHHHTHTTHTHTHHTHTTHTHHTH",
      explanation:
        "The made-up sequence switched sides frequently. That can happen in a real sequence, too.",
    },
  ],
} satisfies SpotTheFakeConfig;
