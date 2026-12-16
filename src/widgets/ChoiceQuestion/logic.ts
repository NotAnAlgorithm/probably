import type { WidgetResult } from "../../engine/types";
import type { ChoiceConfig, ChoiceValue } from "./schema";

export function countStatus(config: ChoiceConfig, value?: ChoiceValue) {
  const entries =
    config.counts?.map((field, index) => value?.entries?.[index] ?? "") ?? [];
  const filled = entries.every(
    (entry) => /^\d+$/.test(entry) && Number.isSafeInteger(Number(entry)),
  );
  const correct =
    filled &&
    entries.every(
      (entry, index) => Number(entry) === config.counts?.[index].expected,
    );
  return { entries, filled, correct };
}
export function completeChoice(
  config: ChoiceConfig,
  value?: ChoiceValue,
  deferred = config.feedbackMode === "deferred",
): WidgetResult | undefined {
  const counts = countStatus(config, value);
  if (
    config.counts &&
    (!value?.checked || !counts.filled || (!deferred && !counts.correct))
  )
    return;
  if (
    config.reasoning &&
    !config.reasoning.answers[value?.reasoning ?? -1]?.correct
  )
    return;
  const selected = config.options.find((option) => option.id === value?.option);
  if (
    !selected ||
    (config.requireConfidence && value?.confidence === undefined)
  )
    return;

  return {
    complete: true,
    correct: selected.correct && counts.correct,
    ...(config.counts ? { counts: counts.entries.map(Number) } : {}),
    value: selected.id,
    confidence: value?.confidence,
    misconceptionsShown:
      !deferred && !selected.correct && selected.misconception
        ? [selected.misconception]
        : undefined,
  };
}
