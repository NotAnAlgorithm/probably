import { useEffect, useState, type CSSProperties } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import widgetStyles from "../widget.module.css";
import styles from "./styles.module.css";
import { comparePrediction } from "./logic";
import { TestCrowdReveal } from "./TestCrowdReveal";
import type { RevealCompareConfig, StandardRevealConfig } from "./schema";

function format(value: number, unit: string) {
  return unit === "%" ? `${value}%` : `${value} ${unit}`.trimEnd();
}

export function RevealCompare(props: WidgetProps<RevealCompareConfig, true>) {
  if (props.config.mode === "test-crowd")
    return <TestCrowdReveal {...props} config={props.config} />;
  return <PredictionReveal {...props} config={props.config} />;
}

function PredictionReveal({
  config,
  value,
  context,
  onChange,
  onComplete,
  locked,
  result,
}: WidgetProps<StandardRevealConfig, true>) {
  const comparison = comparePrediction(
    config,
    context.results[config.predictionFrom],
  );
  const [animate] = useState(() => !value && !locked);
  const available = comparison !== undefined;

  useEffect(() => {
    if (available && !value && !locked) onChange(true);
  }, [available, locked, onChange, value]);

  if (!comparison)
    return (
      <p>
        The earlier prediction is unavailable. Start over to make a new
        prediction.
      </p>
    );
  const { feedback } = comparison;
  const misconception = feedback?.misconception
    ? context.misconceptions[feedback.misconception]
    : undefined;
  const dataAnimate = animate && !context.reducedMotion ? "true" : undefined;
  const previousConfidence = context.results[config.predictionFrom]?.confidence;
  const verdict =
    comparison.mode === "choice"
      ? comparison.correct
        ? "Correct"
        : "Incorrect"
      : comparison.prediction === comparison.actual
        ? "Your estimate matched"
        : comparison.prediction < comparison.actual
          ? "Your estimate was low"
          : "Your estimate was high";

  return (
    <div className={widgetStyles.stack}>
      {comparison.mode === "numeric" ? (
        <>
          <dl className={styles.values}>
            <div>
              <dt>Your estimate</dt>
              <dd>{format(comparison.prediction, comparison.unit)}</dd>
            </div>
            <div>
              <dt>Answer</dt>
              <dd className={widgetStyles.figure}>
                {format(comparison.actual, comparison.unit)}
              </dd>
            </div>
          </dl>
          <div className={styles.scale} aria-hidden="true">
            {(
              [
                ["guess", comparison.prediction],
                ["actual", comparison.actual],
              ] as const
            ).map(([kind, point]) => (
              <div className={styles.track} key={kind}>
                <span
                  className={styles.marker}
                  data-kind={kind}
                  data-animate={dataAnimate}
                  style={
                    {
                      "--position": `${((point - comparison.min) / (comparison.max - comparison.min)) * 100}%`,
                    } as CSSProperties
                  }
                />
              </div>
            ))}
            <div className={styles.ends}>
              <span>{format(comparison.min, comparison.unit)}</span>
              <span>{format(comparison.max, comparison.unit)}</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <p>
            Your answer: <strong>{comparison.prediction}</strong>
          </p>
          <p>
            Correct answer: <strong>{comparison.actual}</strong>
          </p>
        </>
      )}
      <FeedbackCallout
        title={verdict}
        tone={
          comparison.mode === "choice" && comparison.correct
            ? "correct"
            : undefined
        }
      >
        {previousConfidence !== undefined && (
          <p>
            You were {Math.round(previousConfidence * 100)}% sure of your{" "}
            {comparison.mode === "numeric" ? "estimate" : "answer"}.
          </p>
        )}
        {feedback && (
          <p>
            {misconception && (
              <>
                <strong>{misconception.name}.</strong>{" "}
              </>
            )}
            {feedback.message}
          </p>
        )}
      </FeedbackCallout>
      {!locked && !result?.complete && (
        <Button
          onClick={() =>
            onComplete({
              complete: true,
              value: null,
              misconceptionsShown: feedback?.misconception
                ? [feedback.misconception]
                : undefined,
            })
          }
        >
          Continue
        </Button>
      )}
    </div>
  );
}
