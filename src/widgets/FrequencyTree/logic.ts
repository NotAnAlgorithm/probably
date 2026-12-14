import {
  treeFields,
  type FrequencyTreeConfig,
  type FrequencyValue,
  type TreeField,
} from "./schema";

export function checkTree(
  expected: FrequencyTreeConfig["expected"],
  answers: FrequencyValue["answers"],
) {
  const errors: Partial<Record<TreeField, string>> = {};
  for (const field of treeFields) {
    const input = answers[field]?.trim() ?? "";
    if (!input) errors[field] = "Enter a count.";
    else if (!/^\d+$/.test(input) || !Number.isSafeInteger(Number(input)))
      errors[field] = "Use a whole number.";
    else if (Number(input) !== expected[field])
      errors[field] = "Check this count against the crowd.";
  }
  return errors;
}
