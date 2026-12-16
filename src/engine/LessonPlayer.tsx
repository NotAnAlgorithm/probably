import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { misconceptions } from "../content/misconceptions";
import { deriveSeed } from "../lib/prob/rng";
import { Button } from "../ui/Button";
import { PhaseProgress, type ProgressPhase } from "../ui/PhaseProgress";
import { StepRenderer } from "./StepRenderer";
import { stepProgress } from "./storage";
import type { Lesson, Phase, WidgetContext, WidgetResult } from "./types";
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

export function LessonPlayer({
  lesson,
  recapAction,
  baseline,
  baselineTiming,
  revisitStep,
  onReset,
}: {
  lesson: Lesson;
  recapAction?: ReactNode;
  baselineTiming?: WidgetContext["baselineTiming"];
  baseline?: WidgetContext["baseline"];
  revisitStep?: string;
  onReset?: () => void;
}) {
  const { progress, active, finished, dispatch } = useLessonState(lesson);
  const reducedMotion = useReducedMotion();
  const id = useId();
  const target = (index: number) => `${id}-step-${index}`;
  const heading = `${id}-heading`;
  const recap = `${id}-recap`;
  const referenceId = `${id}-reference`;
  const reference = lesson.steps[active]?.reference;
  const requested = revisitStep
    ? lesson.steps.findIndex(({ id }) => id === revisitStep)
    : -1;
  const canRevisit = requested >= 0 && requested <= active;
  const focus = useRef<{ id: string; animate: boolean } | undefined>(
    canRevisit || (active > 0 && !finished)
      ? { id: target(canRevisit ? requested : active), animate: false }
      : { id: heading, animate: false },
  );
  const progressBar = useRef<HTMLDivElement>(null);
  const visible = lesson.steps.slice(0, active + 1);
  const phases = [
    ...new Set(lesson.steps.flatMap(({ phase }) => progressPhase(phase) ?? [])),
  ];
  const current = visible
    .map(({ phase }) => progressPhase(phase))
    .reverse()
    .find((phase) => phase !== undefined);

  function show(id: string, animate = true) {
    const element = document.getElementById(id);
    if (!element) return;

    const barHeight =
      id === heading ? 0 : (progressBar.current?.offsetHeight ?? 0);
    const gap =
      parseFloat(getComputedStyle(element).scrollMarginBlockStart) || 0;
    element.focus({ preventScroll: true });
    window.scrollTo({
      top:
        id === heading
          ? 0
          : window.scrollY +
            element.getBoundingClientRect().top -
            barHeight -
            gap,
      behavior: animate && !reducedMotion ? "smooth" : "instant",
    });
  }

  useLayoutEffect(() => {
    if (focus.current) {
      show(focus.current.id, focus.current.animate);
      focus.current = undefined;
    }
  });

  return (
    <article className={styles.lesson} aria-labelledby={heading}>
      <h1 tabIndex={-1} id={heading}>
        {lesson.title}
      </h1>
      <div className={styles.progress} ref={progressBar}>
        <PhaseProgress
          custom={lesson.progressLabels}
          phases={phases}
          current={finished ? undefined : current}
        />
        {reference && (
          <p className={styles.reference} id={referenceId}>
            {reference}
          </p>
        )}
      </div>
      {requested >= 0 && !canRevisit && (
        <p role="status">
          This review comes later in the lesson. Continue from here to reach it.
        </p>
      )}
      <p>{lesson.hook}</p>
      {lesson.intro && <p>{lesson.intro}</p>}
      {visible.map((step, index) => {
        const saved = stepProgress(progress, step.id);
        const following = lesson.steps[index + 1];
        const next = following ? target(index + 1) : recap;
        const results = Object.fromEntries(
          visible.slice(0, index).flatMap(({ id: earlier }) => {
            const result = stepProgress(progress, earlier)?.result;
            return result ? [[earlier, result] as const] : [];
          }),
        );
        const complete = (result: WidgetResult) => {
          if (!result.complete) return;
          if (index === active) {
            focus.current = {
              id:
                result.correct !== undefined && step.phase !== "commit"
                  ? target(index)
                  : next,
              animate: true,
            };
          }
          dispatch({ kind: "complete", id: step.id, result });
        };

        return (
          <StepRenderer
            key={step.id}
            step={step}
            targetId={target(index)}
            describedBy={
              reference && index === active ? referenceId : undefined
            }
            locked={
              finished ||
              Boolean(saved?.awaitingNext) ||
              (step.phase === "commit" && index < active)
            }
            value={saved?.value}
            result={saved?.result}
            onChange={(value) =>
              dispatch({ kind: "change", id: step.id, value })
            }
            onComplete={complete}
            context={{
              baseline,
              baselineTiming,
              results,
              seed: deriveSeed(lesson.seed, step.id),
              reducedMotion,
              phase: step.phase,
              misconceptions,
            }}
            after={
              index === active &&
              saved?.awaitingNext && (
                <div className={styles.next}>
                  <Button
                    onClick={() => {
                      focus.current = { id: next, animate: true };
                      dispatch({ kind: "next", id: step.id });
                    }}
                  >
                    {!following
                      ? "Read the recap"
                      : step.phase === "transfer" &&
                          following.phase === "transfer"
                        ? "Next question"
                        : "Go to next step"}
                  </Button>
                </div>
              )
            }
          />
        );
      })}
      {finished && (
        <section className={styles.recap} aria-labelledby={recap}>
          <h2 id={recap} tabIndex={-1}>
            Recap
          </h2>
          <ul role="list">
            {lesson.recap.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
          {recapAction && <p>{recapAction}</p>}
        </section>
      )}
      {Object.keys(progress).length > 0 && (
        <Button
          onClick={() => {
            focus.current = { id: heading, animate: true };
            dispatch({ kind: "reset" });
            onReset?.();
          }}
        >
          Start over
        </Button>
      )}
    </article>
  );
}
