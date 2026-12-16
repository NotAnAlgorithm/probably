import type { WidgetConfig } from "../../engine/types";

type SpotConfig = Extract<WidgetConfig, { type: "spot-the-fake" }>["config"];

export const authoredStreakRounds: SpotConfig["rounds"] = [
  {
    fake: "HTHTTHTHHTHTHTTHTHHTHTTHHTHHTH",
    explanation:
      "The made-up sequence changed sides 22 times. Its longest streak was just two flips.",
  },
  {
    fake: "THTTHHHTTHHTTHTHTHTHTHHTTHHTHT",
    explanation:
      "The made-up sequence has three heads in a row near the start and switches sides 20 times in all.",
  },
  {
    fake: "HTTTTTTHHHTHTHTTHTHHTHTHTHHTHT",
    explanation:
      "This time we put six tails in a row in the made-up sequence. The longest streak alone can’t tell you how a sequence was made.",
  },
];
