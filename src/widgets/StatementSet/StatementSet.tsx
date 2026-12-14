import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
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
  onComplete,
  locked,
  result,
}: WidgetProps<StatementSetConfig, StatementValue>) {
  const submission = completeStatements(config, value);
  const checked = result?.complete || locked;
  const saved = statementValueSchema.safeParse(result?.value);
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
              saved.data?.[index] === statement.valid ? "correct" : undefined
            }
          >
            <p>
              {saved.data?.[index] === statement.valid
                ? "Correct"
                : "Incorrect"}
              . Your answer: {verdict(saved.data?.[index] === true)}. Correct
              answer: {verdict(statement.valid)}.
            </p>
            <p>{statement.explanation}</p>
          </FeedbackCallout>
        ) : (
          <SegmentedControl
            key={index}
            label={statement.text}
            options={options}
            value={value?.[index] ?? undefined}
            onChange={(answer) =>
              onChange(
                config.statements.map((_, position) =>
                  position === index ? answer : (value?.[position] ?? null),
                ),
              )
            }
          />
        ),
      )}
      {!checked && (
        <Button
          disabled={!submission}
          onClick={() => submission && onComplete(submission)}
        >
          Check my answers
        </Button>
      )}
    </div>
  );
}
