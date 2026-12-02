import { useEffect, useState, type CSSProperties } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import widgetStyles from "../widget.module.css";
import styles from "./styles.module.css";
import { comparePrediction } from "./logic";
import type { RevealCompareConfig } from "./schema";

function format(value: number, unit: string) {
  return unit === "%" ? `${value}%` : `${value} ${unit}`.trimEnd();
}

export function RevealCompare({
  config,
  value,
  context,
  onChange,
  onComplete,
  locked,
  result,
}: WidgetProps<RevealCompareConfig, true>) {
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

  return (
    <div className={widgetStyles.stack}>
      {comparison.mode === "numeric" ? (
        <>
          <p>
            Your guess:{" "}
            <strong>{format(comparison.prediction, comparison.unit)}</strong>
          </p>
          <p>
            Actual value:{" "}
            <strong className={widgetStyles.figure}>
              {format(comparison.actual, comparison.unit)}
            </strong>
          </p>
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
      {(feedback || comparison.mode === "choice") && (
        <FeedbackCallout
          title={
            comparison.mode === "choice" && comparison.correct
              ? "Correct"
              : misconception?.name
          }
          tone={
            comparison.mode === "choice" && comparison.correct
              ? "correct"
              : undefined
          }
        >
          {feedback && (
            <p>
              {misconception &&
                (previousConfidence ?? 0) >= 0.9 &&
                "This one surprises most people. "}
              {feedback.message}
            </p>
          )}
        </FeedbackCallout>
      )}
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
