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
      "The made-up sequence got to three heads early, then switched sides often. It had 20 switches in all.",
  },
  {
    fake: "HTTTTTTHHHTHTHTTHTHHTHTHTHHTHT",
    explanation:
      "This time the author deliberately included six tails. A long streak is a clue, but either process can produce one.",
  },
];
