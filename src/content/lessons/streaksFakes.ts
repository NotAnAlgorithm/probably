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
    fake: "HTTTHTHTHHTHTHTTHTHHTHTHTHHTHT",
    explanation:
      "The made-up sequence has exactly 15 heads, which a fair coin can give you. The clue here is how often the sides alternated, with 23 switches in 29 gaps.",
  },
];
