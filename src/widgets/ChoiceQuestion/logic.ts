import type { WidgetResult } from "../../engine/types";
import type { ChoiceConfig, ChoiceValue } from "./schema";

export function completeChoice(
  config: ChoiceConfig,
  value?: ChoiceValue,
  deferred = config.feedbackMode === "deferred",
): WidgetResult | undefined {
  const selected = config.options.find((option) => option.id === value?.option);
  if (
    !selected ||
    (config.requireConfidence && value?.confidence === undefined)
  )
    return;

  return {
    complete: true,
    correct: selected.correct,
    value: selected.id,
    confidence: value?.confidence,
    misconceptionsShown:
      !deferred && !selected.correct && selected.misconception
        ? [selected.misconception]
        : undefined,
  };
}
