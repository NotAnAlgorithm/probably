import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { ConfidencePicker } from "../../ui/ConfidencePicker";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import { SegmentedControl } from "../../ui/SegmentedControl";
import styles from "../widget.module.css";
import { completeChoice } from "./logic";
import type { ChoiceConfig, ChoiceValue } from "./schema";

export function ChoiceQuestion({
  config,
  value,
  onChange,
  onComplete,
  context,
  result,
  locked,
}: WidgetProps<ChoiceConfig, ChoiceValue>) {
  const selected = config.options.find(({ id }) => id === result?.value);
  const answer = config.options.find(({ correct }) => correct);
  const deferred =
    context.phase === "commit" || config.feedbackMode === "deferred";
  const submission = completeChoice(config, value, deferred);

  if (locked || result?.complete) {
    const misconception = selected?.misconception
      ? context.misconceptions[selected.misconception]
      : undefined;
    return (
      <div className={styles.stack}>
        <p>Your answer: {selected?.label ?? "Unavailable"}</p>
        {result?.confidence !== undefined && (
          <p>Confidence: {Math.round(result.confidence * 100)}%</p>
        )}
        {selected && !deferred && (
          <FeedbackCallout
            title={
              selected.correct
                ? "Correct"
                : (misconception?.name ?? "Take another look")
            }
            tone={selected.correct ? "correct" : undefined}
          >
            {!selected.correct && <p>Correct answer: {answer?.label}</p>}
            {(selected.feedback || misconception) && (
              <p>
                {!selected.correct &&
                  (result?.confidence ?? 0) >= 0.9 &&
                  "This one surprises most people. "}
                {selected.feedback ?? misconception?.correction}
              </p>
            )}
          </FeedbackCallout>
        )}
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <SegmentedControl
        label={config.label}
        options={config.options.map(({ id, label }) => ({ value: id, label }))}
        value={value?.option}
        onChange={(option) => onChange({ ...value, option })}
        stacked
      />
      {config.requireConfidence && (
        <ConfidencePicker
          value={value?.confidence}
          onChange={(confidence) => onChange({ ...value, confidence })}
        />
      )}
      <Button
        disabled={!submission}
        onClick={() => submission && onComplete(submission)}
      >
        {config.feedbackMode === "deferred"
          ? "Lock in my answer"
          : "Check my answer"}
      </Button>
    </div>
  );
}
