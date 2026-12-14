import { useEffect, useReducer } from "react";
import {
  readProgress,
  stepProgress,
  writeProgress,
  type LessonProgress,
} from "./storage";
import type { JsonValue, Lesson, WidgetResult } from "./types";

type Action =
  | { kind: "change"; id: string; value: JsonValue }
  | { kind: "complete"; id: string; result: WidgetResult }
  | { kind: "next"; id: string }
  | { kind: "reset" };

function currentStep(lesson: Lesson, progress: LessonProgress): number {
  const index = lesson.steps.findIndex(({ id }) => {
    const step = stepProgress(progress, id);
    return !step?.result?.complete || step.awaitingNext;
  });
  return index === -1 ? lesson.steps.length : index;
}

function initialize(lesson: Lesson): LessonProgress {
  const saved = readProgress(lesson.slug);
  const last = currentStep(lesson, saved);
  return Object.fromEntries(
    lesson.steps.slice(0, last + 1).flatMap(({ id }) => {
      const step = stepProgress(saved, id);
      return step ? [[id, step]] : [];
    }),
  );
}

function reduce(
  lesson: Lesson,
  progress: LessonProgress,
  action: Action,
): LessonProgress {
  if (action.kind === "reset") return {};
  const index = lesson.steps.findIndex(({ id }) => id === action.id);
  const active = currentStep(lesson, progress);

  if (
    index < 0 ||
    index > active ||
    active === lesson.steps.length ||
    (index < active && lesson.steps[index].phase === "commit")
  )
    return progress;
  if (action.kind === "complete" && !action.result.complete) return progress;

  const previous = stepProgress(progress, action.id);
  if (action.kind === "next") {
    if (index !== active || !previous?.awaitingNext) return progress;
    return {
      ...progress,
      [action.id]: { ...previous, awaitingNext: undefined },
    };
  }
  if (previous?.awaitingNext) return progress;
  if (action.kind === "change" && previous?.value === action.value)
    return progress;

  return {
    ...progress,
    [action.id]:
      action.kind === "change"
        ? { ...previous, value: action.value }
        : {
            ...previous,
            result: action.result,
            awaitingNext:
              index === active &&
              lesson.steps[index].phase !== "commit" &&
              action.result.correct !== undefined
                ? true
                : undefined,
          },
  };
}

export function useLessonState(lesson: Lesson) {
  const [progress, dispatch] = useReducer(
    (state: LessonProgress, action: Action) => reduce(lesson, state, action),
    lesson,
    initialize,
  );

  useEffect(
    () => writeProgress(lesson.slug, progress),
    [lesson.slug, progress],
  );

  const active = currentStep(lesson, progress);
  return {
    progress,
    active,
    finished: active === lesson.steps.length,
    dispatch,
  };
}
