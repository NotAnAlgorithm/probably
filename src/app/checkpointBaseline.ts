import { courseOutline } from "../content/courseOutline";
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

export type Timing = "early" | "late" | "unknown";
const timingKey = "pl:v1:quick-check-timing";
const snapshotKey = key + "-timing";
function timingAt(key: string): Timing {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "late" || saved === "early") return saved;
  } catch {
    return "unknown";
  }
  return "unknown";
}
function storeTiming(key: string, value: Timing) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* An unverified baseline stays unknown. */
  }
}
export function startTiming() {
  if (!Object.keys(readProgress("quick-check")).length) restartTiming();
}
export function restartTiming() {
  const late = courseOutline.some(
    ({ slug }) => Object.keys(readProgress(slug)).length,
  );
  storeTiming(timingKey, late ? "late" : "early");
}
export function currentTiming() {
  return timingAt(timingKey);
}
export function attemptTiming() {
  return Object.keys(readProgress("checkpoint")).length
    ? timingAt(snapshotKey)
    : currentTiming();
}
export function saveAttemptTiming(value: Timing) {
  storeTiming(snapshotKey, value);
}
