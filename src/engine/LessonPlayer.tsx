import { useId, useLayoutEffect, useRef } from "react";
import { misconceptions } from "../content/misconceptions";
import { deriveSeed } from "../lib/prob/rng";
import { Button } from "../ui/Button";
import { PhaseProgress, type ProgressPhase } from "../ui/PhaseProgress";
import { StepRenderer } from "./StepRenderer";
import { stepProgress } from "./storage";
import type { Lesson, Phase, WidgetResult } from "./types";
import { useLessonState } from "./useLessonState";
import { useReducedMotion } from "./useReducedMotion";
import styles from "./LessonPlayer.module.css";

function progressPhase(phase: Phase): ProgressPhase | undefined {
  switch (phase) {
    case "simulate":
      return "build";
    case "explore":
    case "recap":
      return;
    default:
      return phase;
  }
}

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { progress, active, finished, dispatch } = useLessonState(lesson);
  const reducedMotion = useReducedMotion();
  const id = useId();
  const target = (index: number) => `${id}-step-${index}`;
  const heading = `${id}-heading`;
  const recap = `${id}-recap`;
  const focus = useRef<string>(undefined);
  const visible = lesson.steps.slice(0, active + 1);
  const phases = [
    ...new Set(lesson.steps.flatMap(({ phase }) => progressPhase(phase) ?? [])),
  ];
  const current = visible
    .map(({ phase }) => progressPhase(phase))
    .reverse()
    .find((phase) => phase !== undefined);

  useLayoutEffect(() => {
    if (focus.current) {
      document.getElementById(focus.current)?.focus();
      focus.current = undefined;
    }
  });

  return (
    <article className={styles.lesson} aria-labelledby={heading}>
      <h1 tabIndex={-1} id={heading}>
        {lesson.title}
      </h1>
      <div className={styles.progress}>
        <PhaseProgress
          phases={phases}
          current={finished ? undefined : current}
        />
      </div>
      <p>{lesson.hook}</p>
      {visible.map((step, index) => {
        const saved = stepProgress(progress, step.id);
        const results = Object.fromEntries(
          visible.slice(0, index).flatMap(({ id: earlier }) => {
            const result = stepProgress(progress, earlier)?.result;
            return result ? [[earlier, result] as const] : [];
          }),
        );
        const complete = (result: WidgetResult) => {
          if (!result.complete) return;
          if (index === active) {
            focus.current =
              result.correct !== undefined && step.phase !== "commit"
                ? target(index)
                : index + 1 < lesson.steps.length
                  ? target(index + 1)
                  : recap;
          }
          dispatch({ kind: "complete", id: step.id, result });
        };

        return (
          <StepRenderer
            key={step.id}
            step={step}
            targetId={target(index)}
            locked={finished || (step.phase === "commit" && index < active)}
            value={saved?.value}
            result={saved?.result}
            onChange={(value) =>
              dispatch({ kind: "change", id: step.id, value })
            }
            onComplete={complete}
            context={{
              results,
              seed: deriveSeed(lesson.seed, step.id),
              reducedMotion,
              phase: step.phase,
              misconceptions,
            }}
          />
        );
      })}
      {finished && (
        <section className={styles.recap} aria-labelledby={recap}>
          <h2 id={recap} tabIndex={-1}>
            Recap
          </h2>
          <ul>
            {lesson.recap.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
        </section>
      )}
      {Object.keys(progress).length > 0 && (
        <Button
          onClick={() => {
            focus.current = heading;
            dispatch({ kind: "reset" });
          }}
        >
          Start over
        </Button>
      )}
    </article>
  );
}
