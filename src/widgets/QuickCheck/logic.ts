import type { CheckAnswers, CheckItem } from "./schema";

export function nextCheckItem(
  items: readonly CheckItem[],
  answers: CheckAnswers,
) {
  return items.findIndex(
    (item) => !item.options.some(({ id }) => id === answers[item.id]),
  );
}
