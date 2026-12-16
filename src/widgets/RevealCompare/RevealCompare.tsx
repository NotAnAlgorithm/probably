import { estimateConfidence } from "../../ui/estimateConfidence";
import { useEffect, useState } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import widgetStyles from "../widget.module.css";
import { ComparisonScale } from "./ComparisonScale";
import { comparePrediction } from "./logic";
import { TestCrowdReveal } from "./TestCrowdReveal";
import type { RevealCompareConfig, StandardRevealConfig } from "./schema";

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
        <ComparisonScale
          {...comparison}
          label={config.mode === "numeric" ? config.label : undefined}
          actualLabel="Answer"
          animate={animate && !context.reducedMotion}
        />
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
            {comparison.mode === "numeric"
              ? `Confidence in your estimate: ${estimateConfidence(previousConfidence)}`
              : `You were ${Math.round(previousConfidence * 100)}% sure of your answer.`}
          </p>
        )}
        {feedback && (
          <p>
            {misconception && (
              <>
                <strong>
                  {misconception.name}
                  {misconception.name.endsWith("?") ? "" : "."}
                </strong>{" "}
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
