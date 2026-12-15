import type { WidgetResult } from "../../engine/types";
import type { CalibrationSummaryConfig } from "./schema";

export const calibrationSummaryDemo: CalibrationSummaryConfig = {
  resultsFrom: ["first", "second", "third", "fourth"],
};
export const calibrationSummaryDemoResults: Record<string, WidgetResult> = {
  first: { complete: true, value: null, confidence: 0.5, correct: true },
  second: { complete: true, value: null, confidence: 0.5, correct: false },
  third: { complete: true, value: null, confidence: 0.7, correct: true },
  fourth: { complete: true, value: null, confidence: 0.9, correct: false },
};
