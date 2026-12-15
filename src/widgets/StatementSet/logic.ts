import type { WidgetResult } from "../../engine/types";
import type { StatementSetConfig, StatementValue } from "./schema";

export function completeStatements(
  config: StatementSetConfig,
  value?: StatementValue,
): WidgetResult | undefined {
  const answers = Array.isArray(value) ? value : value?.answers;
  const confidence = Array.isArray(value) ? undefined : value?.confidence;
  if (
    !answers ||
    answers.length !== config.statements.length ||
    answers.some((answer) => answer === null) ||
    (config.requireConfidence && confidence === undefined)
  )
    return;
  return {
    complete: true,
    value: answers,
    ...(confidence === undefined ? {} : { confidence }),
    correct: config.statements.every(
      ({ valid }, index) => answers[index] === valid,
    ),
  };
}
