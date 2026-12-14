import type { WidgetResult } from "../../engine/types";
import type { RevealCompareConfig } from "./schema";

export const revealDemo: Extract<RevealCompareConfig, { mode: "numeric" }> = {
  mode: "numeric",
  predictionFrom: "guess",
  min: 0,
  max: 100,
  actual: 50,
  unit: "%",
  feedback: [
    {
      range: [0, 45],
      message: "Both sides of a fair coin are equally likely on the next flip.",
    },
  ],
};
export const revealDemoResults: Record<string, WidgetResult> = {
  guess: { complete: true, value: 30, confidence: 0.7 },
};
