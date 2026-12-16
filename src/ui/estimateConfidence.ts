import type { Confidence } from "../lib/prob/calibration";
export const estimateConfidence = (level: Confidence) =>
  ({
    0.33: "Guessing",
    0.5: "Guessing",
    0.7: "Leaning",
    0.9: "Fairly sure",
    0.99: "Very sure",
  })[level];
