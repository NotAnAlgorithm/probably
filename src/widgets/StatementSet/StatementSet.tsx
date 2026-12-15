import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { ConfidencePicker } from "../../ui/ConfidencePicker";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import { SegmentedControl } from "../../ui/SegmentedControl";
import styles from "../widget.module.css";
import { completeStatements } from "./logic";
import {
  statementValueSchema,
  type StatementSetConfig,
  type StatementValue,
} from "./schema";

const options = [
  { value: true, label: "Valid" },
  { value: false, label: "Invalid" },
] as const;
const verdict = (valid: boolean) => (valid ? "Valid" : "Invalid");

export function StatementSet({
  config,
  value,
  onChange,
  context,
  onComplete,
  locked,
  result,
}: WidgetProps<StatementSetConfig, StatementValue>) {
  const submission = completeStatements(config, value);
  const answers = Array.isArray(value) ? value : value?.answers;
  const confidence = Array.isArray(value) ? undefined : value?.confidence;
  const deferred = context.phase === "commit";
  const checked = result?.complete || locked;
  const saved = statementValueSchema.safeParse(result?.value);
  const judgments = Array.isArray(saved.data)
    ? saved.data
    : saved.data?.answers;
  if (checked && deferred) {
    return (
      <div className={styles.stack}>
        {judgments?.map((answer, index) => (
          <p key={index}>Your answer: {verdict(answer === true)}</p>
        ))}
        {result?.confidence !== undefined && (
          <p>Confidence: {Math.round(result.confidence * 100)}%</p>
        )}
      </div>
    );
  }
  return (
    <div className={styles.stack}>
      {checked && (
        <strong>
          {result?.correct
            ? "All statements correct"
            : "Some answers were incorrect"}
        </strong>
      )}
      {config.statements.map((statement, index) =>
        checked ? (
          <FeedbackCallout
            key={index}
            title={statement.text}
            tone={
              judgments?.[index] === statement.valid ? "correct" : undefined
            }
          >
            <p>
              {judgments?.[index] === statement.valid ? "Correct" : "Incorrect"}
              . Your answer: {verdict(judgments?.[index] === true)}. Correct
              answer: {verdict(statement.valid)}.
            </p>
            <p>{statement.explanation}</p>
          </FeedbackCallout>
        ) : (
          <SegmentedControl
            key={index}
            label={statement.text}
            options={options}
            value={answers?.[index] ?? undefined}
            onChange={(answer) => {
              const updated = config.statements.map((_, position) =>
                position === index ? answer : (answers?.[position] ?? null),
              );
              onChange(
                config.requireConfidence
                  ? { answers: updated, confidence }
                  : updated,
              );
            }}
          />
        ),
      )}
      {!checked && config.requireConfidence && (
        <ConfidencePicker
          value={confidence}
          onChange={(next) =>
            onChange({
              answers: answers ?? config.statements.map(() => null),
              confidence: next,
            })
          }
        />
      )}
      {!checked && (
        <Button
          disabled={!submission}
          onClick={() => submission && onComplete(submission)}
        >
          {deferred ? "Lock in my answer" : "Check my answers"}
        </Button>
      )}
    </div>
  );
}
