import { readProgress, stepProgress } from "../engine/storage";
import {
  checkAnswersSchema,
  type CheckAnswers,
} from "../widgets/QuickCheck/schema";

const key = "pl:v1:checkpoint-baseline";

export function currentBaseline(): CheckAnswers | null {
  const result = stepProgress(readProgress("quick-check"), "baseline")?.result;
  if (!result?.complete) return null;
  const answers = checkAnswersSchema.safeParse(result.value);
  return answers.success ? answers.data : null;
}

export function attemptBaseline(): CheckAnswers | null {
  if (Object.keys(readProgress("checkpoint")).length === 0)
    return currentBaseline();
  try {
    const raw = window.localStorage.getItem(key);
    const snapshot = checkAnswersSchema.safeParse(raw ? JSON.parse(raw) : null);
    return snapshot.success ? snapshot.data : null;
  } catch {
    return null;
  }
}

export function saveAttemptBaseline(baseline: CheckAnswers | null) {
  try {
    window.localStorage.setItem(key, JSON.stringify(baseline));
  } catch {
    // The assessment remains usable when storage is blocked.
  }
}
