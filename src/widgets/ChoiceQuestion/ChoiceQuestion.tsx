import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { ConfidencePicker } from "../../ui/ConfidencePicker";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import { SegmentedControl } from "../../ui/SegmentedControl";
import styles from "../widget.module.css";
import choiceStyles from "./ChoiceQuestion.module.css";
import { ReasoningQuestion } from "../../ui/ReasoningQuestion";
import { countStatus, completeChoice } from "./logic";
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
    const confidence = result?.confidence;
    const confidentMiss =
      !deferred &&
      selected?.correct === false &&
      confidence !== undefined &&
      confidence >= 0.9;
    return (
      <div className={styles.stack}>
        <p>{config.label}</p>
        {result?.counts &&
          config.counts?.map((field, i) => (
            <p key={field.label}>
              {field.label} {result.counts?.[i]}
            </p>
          ))}
        <p>Your answer: {selected?.label ?? "Unavailable"}</p>
        {confidence !== undefined && !confidentMiss && (
          <p>Confidence: {Math.round(confidence * 100)}%</p>
        )}
        {selected && !deferred && (
          <FeedbackCallout
            title={selected.correct ? "Correct" : "Incorrect"}
            tone={selected.correct ? "correct" : undefined}
          >
            {confidentMiss && (
              <p>
                You were {Math.round(confidence * 100)}% sure of that answer.
              </p>
            )}
            {!selected.correct && <p>Correct answer: {answer?.label}</p>}
            {(selected.feedback || misconception) && (
              <p>
                {!selected.correct && misconception && (
                  <>
                    <strong>
                      {misconception.name}
                      {misconception.name.endsWith("?") ? "" : "."}
                    </strong>{" "}
                  </>
                )}
                {selected.feedback ?? misconception?.correction}
              </p>
            )}
          </FeedbackCallout>
        )}
        {selected && !deferred && config.answerCrowd && (
          <AnswerCrowd config={config.answerCrowd} seed={context.seed} />
        )}
      </div>
    );
  }

  const counts = countStatus(config, value);
  const ready =
    !config.counts || (value?.checked && (deferred || counts.correct));
  return (
    <div className={styles.stack}>
      {config.reasoning && (
        <ReasoningQuestion
          question={config.reasoning}
          selected={value?.reasoning}
          onSelect={(reasoning) => onChange({ reasoning })}
        />
      )}
      {(!config.reasoning ||
        config.reasoning.answers[value?.reasoning ?? -1]?.correct) && (
        <>
          {config.counts && (
            <>
              <p>{config.label}</p>
              <p>Enter whole numbers for each count.</p>
              {config.counts.map((field, index) => (
                <label key={field.label} className={choiceStyles.count}>
                  {field.label}
                  <input
                    type="text"
                    inputMode="numeric"
                    value={counts.entries[index]}
                    onChange={(event) => {
                      const entries = [...counts.entries];
                      entries[index] = event.currentTarget.value;
                      onChange({
                        entries,
                        checked: false,
                        reasoning: value?.reasoning,
                      });
                    }}
                  />
                </label>
              ))}
              {!ready && (
                <Button
                  disabled={!counts.filled}
                  onClick={() => onChange({ ...value, checked: true })}
                >
                  {deferred ? "Use these counts" : "Check counts"}
                </Button>
              )}
              <div role="status">
                {value?.checked &&
                  !deferred &&
                  !counts.correct &&
                  config.counts.map(
                    (field, i) =>
                      Number(counts.entries[i]) !== field.expected && (
                        <p key={field.label}>
                          {field.hint ?? "Check the count for " + field.label}
                        </p>
                      ),
                  )}
              </div>
            </>
          )}
          {ready && (
            <>
              <SegmentedControl
                label={
                  config.counts
                    ? "Which percentage follows from your counts?"
                    : config.label
                }
                options={config.options.map(({ id, label }) => ({
                  value: id,
                  label,
                }))}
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
                {deferred ? "Lock in my answer" : "Check my answer"}
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}

function AnswerCrowd({
  config,
  seed,
}: {
  config: NonNullable<ChoiceConfig["answerCrowd"]>;
  seed: number;
}) {
  const { positives, matches, matchLabel, positiveLabel, caption } = config;
  const ids = (length: number) => Array.from({ length }, (_, id) => id);
  const people = crowdFromAttributes(positives, {
    has: ids(matches),
    positive: ids(positives),
  });

  return (
    <figure className={choiceStyles.answerCrowd}>
      <CrowdLegend has={matchLabel} positive={positiveLabel} />
      <CrowdGrid people={people} seed={seed} />
      <figcaption>
        <strong>
          {matches} out of {positives}
        </strong>{" "}
        {caption}
      </figcaption>
    </figure>
  );
}
