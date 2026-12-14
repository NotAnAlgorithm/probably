import type { WidgetResult } from "../../engine/types";
import type { StandardRevealConfig } from "./schema";

export function comparePrediction(
  config: StandardRevealConfig,
  previous?: Readonly<WidgetResult>,
) {
  if (!previous?.complete) return;
  const prediction = previous.value;
  if (config.mode === "numeric") {
    if (
      typeof prediction !== "number" ||
      prediction < config.min ||
      prediction > config.max
    )
      return;
    return {
      mode: config.mode,
      prediction,
      actual: config.actual,
      min: config.min,
      max: config.max,
      unit: config.unit,
      feedback: config.feedback.find(
        ({ range: [min, max] }) => min <= prediction && prediction <= max,
      ),
    };
  }
  if (typeof prediction !== "string") return;
  const selected = config.options.find(({ id }) => id === prediction);
  const actual = config.options.find(({ id }) => id === config.actual);
  if (!selected || !actual) return;
  return {
    mode: config.mode,
    prediction: selected.label,
    actual: actual.label,
    correct: selected.id === actual.id,
    feedback: config.feedback.find(({ option }) => option === prediction),
  };
}
