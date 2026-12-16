import { ReasoningQuestion } from "../../ui/ReasoningQuestion";
import { useState, useId, useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { summarizeTestCounts } from "../../lib/prob/bayes";
import { Button } from "../../ui/Button";
import widgetStyles from "../widget.module.css";
import styles from "./FrequencyTree.module.css";
import { checkTree } from "./logic";
import {
  treeFields,
  type FrequencyTreeConfig,
  type FrequencyValue,
  type TreeField,
} from "./schema";

const branches = [
  {
    group: "withCondition",
    positive: "truePositives",
    negative: "falseNegatives",
  },
  {
    group: "withoutCondition",
    positive: "falsePositives",
    negative: "trueNegatives",
  },
] as const;

const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function FrequencyTree({
  config,
  value,
  result,
  locked,
  onChange,
  onComplete,
}: WidgetProps<FrequencyTreeConfig, FrequencyValue>) {
  const [selected, select] = useState<number>();
  const { expected, labels } = config;
  const totals = summarizeTestCounts(expected);
  const answers = value?.answers ?? {};
  const errors = value?.checked ? checkTree(expected, answers) : {};
  const ready =
    result?.complete ||
    locked ||
    (value?.checked === "accepted" && Object.keys(errors).length === 0);
  const id = useId();
  const focus = useRef<string | undefined>(undefined);

  useLayoutEffect(() => {
    if (focus.current) {
      document.getElementById(focus.current)?.focus();
      focus.current = undefined;
    }
  });

  function field(key: TreeField, label: string) {
    if (ready)
      return (
        <p>
          {label} <strong>{number.format(expected[key])}</strong>
        </p>
      );
    const inputId = `${id}-${key}`;
    const error = errors[key];
    return (
      <div className={styles.field}>
        <label htmlFor={inputId}>{label}</label>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={answers[key] ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          onChange={(event) =>
            onChange({
              answers: { ...answers, [key]: event.currentTarget.value },
              checked: value?.checked,
            })
          }
        />
        {error && (
          <p id={`${inputId}-error`} className={styles.error}>
            <strong>Incorrect.</strong> {error}
          </p>
        )}
      </div>
    );
  }

  const ratio = totals.chanceGivenPositive;
  return (
    <form
      className={widgetStyles.stack}
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) return;
        const problems = checkTree(expected, answers);
        const first = treeFields.find((key) => problems[key]);
        focus.current = first ? `${id}-${first}` : `${id}-result`;
        onChange({ answers, checked: first ? "retry" : "accepted" });
      }}
    >
      <div className={styles.tree}>
        <p className={styles.root}>
          <strong>{number.format(totals.population)}</strong>{" "}
          {labels.population}
        </p>
        <div className={styles.branches}>
          {branches.map(({ group, positive, negative }) => (
            <fieldset key={group} className={styles.branch}>
              <legend>{labels[group]}</legend>
              {field(group, "People in this group")}
              <div className={styles.leaves}>
                {field(positive, labels.positive)}
                <p className={styles.derived}>
                  {labels.negative}{" "}
                  <strong>
                    {ready ? number.format(totals[negative]) : "—"}
                  </strong>
                </p>
              </div>
            </fieldset>
          ))}
        </div>
      </div>
      {ready ? (
        <div className={styles.result} tabIndex={-1} id={`${id}-result`}>
          {ratio.proportion === null ? (
            <p>Nobody tested positive.</p>
          ) : (
            <p>
              <strong className={widgetStyles.figure}>
                {number.format(ratio.numerator)} out of{" "}
                {number.format(ratio.denominator)}
              </strong>{" "}
              {percent.format(ratio.proportion)} of those who tested positive
              had {config.conditionName ?? "the condition"}.
            </p>
          )}
        </div>
      ) : (
        <Button type="submit">Check counts</Button>
      )}
      {ready && !locked && !result?.complete && (
        <>
          {config.question && (
            <ReasoningQuestion
              question={config.question}
              selected={selected}
              onSelect={select}
            />
          )}
          <Button
            disabled={
              !!config.question &&
              (selected === undefined ||
                !config.question.answers[selected]?.correct)
            }
            onClick={() => onComplete({ complete: true, value: expected })}
          >
            Continue
          </Button>
        </>
      )}
    </form>
  );
}
