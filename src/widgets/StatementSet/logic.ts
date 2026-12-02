import type { WidgetResult } from "../../engine/types";
import type { StatementSetConfig, StatementValue } from "./schema";

export function completeStatements(
  config: StatementSetConfig,
  value?: StatementValue,
): WidgetResult | undefined {
  if (
    !value ||
    value.length !== config.statements.length ||
    value.some((answer) => answer === null)
  )
    return;
  return {
    complete: true,
    value,
    correct: config.statements.every(
      ({ valid }, index) => value[index] === valid,
    ),
  };
}
