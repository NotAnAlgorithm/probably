import { useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { fromTable } from "../../lib/prob/conditional";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import { SegmentedControl } from "../../ui/SegmentedControl";
import widgetStyles from "../widget.module.css";
import { checkSelection, groupSize, ratioAt } from "./logic";
import {
  groupSchema,
  type TwoWayTableConfig,
  type TwoWayTableValue,
} from "./schema";
import styles from "./TwoWayTable.module.css";

const axes = [0, 1] as const;
const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function TwoWayTable({
  config,
  value,
  result,
  locked,
  context,
  onChange,
  onComplete,
}: WidgetProps<TwoWayTableConfig, TwoWayTableValue>) {
  const { counts, rows, cols, questions, totalLabel } = config;
  const table = fromTable(counts);
  const draft =
    value && value.question < questions.length ? value : { question: 0 };
  const question = questions[draft.question];
  const groups = {
    "row-0": rows[0],
    "row-1": rows[1],
    "column-0": cols[0],
    "column-1": cols[1],
    all: totalLabel,
  };
  const selection =
    draft.group && draft.cell
      ? checkSelection(question, draft.group, draft.cell)
      : undefined;
  const feedback = draft.checked ? selection : undefined;
  const accepted = feedback?.correct === true;
  const finished = locked || Boolean(result?.complete);
  const ratio =
    draft.group && draft.cell && ratioAt(table, draft.group, draft.cell);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusQuestion = useRef(false);

  useLayoutEffect(() => {
    if (focusQuestion.current) {
      heading.current?.focus();
      focusQuestion.current = false;
    }
  }, [draft.question]);

  const ratioText = (
    numerator: number,
    denominator: number,
    proportion: number,
  ) =>
    `${number.format(numerator)} out of ${number.format(denominator)} (${percent.format(proportion)})`;

  return (
    <div className={widgetStyles.stack}>
      {!finished && (
        <>
          <h3 className={styles.question} ref={heading} tabIndex={-1}>
            {question.prompt}
          </h3>
          {questions.length > 1 && (
            <p className={styles.position}>
              Question {draft.question + 1} of {questions.length}
            </p>
          )}
          {!accepted && (
            <SegmentedControl
              label="Out of whom?"
              options={groupSchema.options.map((group) => ({
                value: group,
                label: groups[group],
              }))}
              value={draft.group}
              onChange={(group) =>
                onChange({
                  question: draft.question,
                  group,
                  misconceptionsShown: draft.misconceptionsShown,
                })
              }
            />
          )}
        </>
      )}
      <table className={styles.table}>
        <caption>{config.caption}</caption>
        <thead>
          <tr>
            <td></td>
            {cols.map((col, index) => (
              <th
                key={index}
                scope="col"
                data-in-group={
                  draft.group === `column-${index}` ? true : undefined
                }
              >
                {col}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {axes.map((row) => (
            <tr key={row}>
              <th
                scope="row"
                data-in-group={draft.group === `row-${row}` ? true : undefined}
              >
                {rows[row]}
              </th>
              {axes.map((col) => (
                <td
                  key={col}
                  data-in-group={
                    draft.group && ratioAt(table, draft.group, [row, col])
                      ? true
                      : undefined
                  }
                >
                  {finished || accepted || !draft.group ? (
                    number.format(counts[row][col])
                  ) : (
                    <button
                      type="button"
                      className={styles.cell}
                      aria-label={`${rows[row]}, ${cols[col]}: ${number.format(counts[row][col])}`}
                      aria-pressed={
                        draft.cell?.[0] === row && draft.cell[1] === col
                      }
                      onClick={() =>
                        onChange({ ...draft, cell: [row, col], checked: false })
                      }
                    >
                      {number.format(counts[row][col])}
                    </button>
                  )}
                </td>
              ))}
              <td
                data-in-group={draft.group === `row-${row}` ? true : undefined}
              >
                {number.format(table.rowTotals[row])}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            {table.columnTotals.map((count, index) => (
              <td
                key={index}
                data-in-group={
                  draft.group === `column-${index}` ? true : undefined
                }
              >
                {number.format(count)}
              </td>
            ))}
            <td data-in-group={draft.group === "all" ? true : undefined}>
              {number.format(table.total)}
            </td>
          </tr>
        </tfoot>
      </table>
      {finished ? (
        <dl className={styles.answers}>
          {questions.map((item, index) => {
            const answer = ratioAt(table, item.group, item.cell);
            return (
              answer?.proportion != null && (
                <div key={index}>
                  <dt>{item.prompt}</dt>
                  <dd>
                    {ratioText(
                      answer.numerator,
                      answer.denominator,
                      answer.proportion,
                    )}
                  </dd>
                </div>
              )
            );
          })}
        </dl>
      ) : (
        <>
          <div className={styles.response} role="status">
            {draft.group && (
              <>
                <p>
                  <strong>
                    {ratio && ratio.proportion !== null
                      ? ratioText(
                          ratio.numerator,
                          ratio.denominator,
                          ratio.proportion,
                        )
                      : `${draft.cell ? number.format(counts[draft.cell[0]][draft.cell[1]]) : "?"} out of ${number.format(groupSize(table, draft.group))}`}
                  </strong>
                </p>
                {!draft.cell && <p>Choose a cell in the table.</p>}
                {draft.cell && !ratio && (
                  <p>That cell is outside the group you chose.</p>
                )}
              </>
            )}
            {accepted && (
              <FeedbackCallout title="Correct" tone="correct" children={null} />
            )}
            {feedback && !feedback.correct && (
              <FeedbackCallout
                title={
                  feedback.misconception
                    ? context.misconceptions[feedback.misconception].name
                    : "Try again"
                }
              >
                <div>
                  {feedback.part === "group" ? (
                    <>
                      Who belongs in the group named at the start of the
                      question?
                      <details>
                        <summary>Show the starting group</summary>Use the total
                        for “{groups[question.group]}” as your starting point.
                      </details>
                    </>
                  ) : (
                    "Keep your group and look for the cell that answers the question."
                  )}
                </div>
              </FeedbackCallout>
            )}
          </div>
          {accepted ? (
            <Button
              onClick={() => {
                if (draft.question + 1 === questions.length) {
                  onComplete({
                    complete: true,
                    value: null,
                    misconceptionsShown: draft.misconceptionsShown,
                  });
                } else {
                  focusQuestion.current = true;
                  onChange({
                    question: draft.question + 1,
                    misconceptionsShown: draft.misconceptionsShown,
                  });
                }
              }}
            >
              {draft.question + 1 === questions.length
                ? "Continue"
                : "Next question"}
            </Button>
          ) : (
            <Button
              disabled={!selection}
              onClick={() => {
                if (!selection) return;
                const shown = draft.misconceptionsShown ?? [];
                const misconception = selection.correct
                  ? undefined
                  : selection.misconception;
                onChange({
                  ...draft,
                  checked: true,
                  misconceptionsShown:
                    misconception && !shown.includes(misconception)
                      ? [...shown, misconception]
                      : shown,
                });
              }}
            >
              Check my answer
            </Button>
          )}
        </>
      )}
    </div>
  );
}
