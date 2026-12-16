import type { WidgetResult } from "../../engine/types";
import type { PredictSliderConfig, PredictValue } from "./schema";

export function completePrediction(
  config: PredictSliderConfig,
  value: PredictValue,
): WidgetResult | undefined {
  if (
    value.prediction === undefined ||
    value.confidence === undefined ||
    value.prediction < config.min ||
    value.prediction > config.max
  )
    return;
  const increments = (value.prediction - config.min) / config.step;
  if (Math.abs(increments - Math.round(increments)) > 1e-8) return;

  return {
    complete: true,
    value: value.prediction,
    confidence: value.confidence,
  };
}
