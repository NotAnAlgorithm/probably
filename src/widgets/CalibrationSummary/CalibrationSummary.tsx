import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import widgetStyles from "../widget.module.css";
import { summarizeCalibration } from "./logic";
import type { CalibrationSummaryConfig } from "./schema";
import styles from "./CalibrationSummary.module.css";

const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});
const plotX = (value: number) => 42 + value * 184;
const plotY = (value: number) => 196 - value * 184;

export function CalibrationSummary({
  config,
  context,
  result,
  locked,
  onComplete,
}: WidgetProps<CalibrationSummaryConfig, null>) {
  const buckets = summarizeCalibration(config.resultsFrom, context.results);
  const answered = buckets.reduce((total, bucket) => total + bucket.total, 0);

  return (
    <div className={widgetStyles.stack}>
      <p>
        Confidence is how sure you felt. Accuracy is the share you got right at
        that confidence level.
      </p>
      {answered > 0 ? (
        <>
          <figure className={styles.figure}>
            <figcaption>
              <strong>Confidence and accuracy</strong>
            </figcaption>
            <svg viewBox="0 0 256 232" aria-hidden="true">
              <path className={styles.axis} d="M42 12V196H226" />
              <line
                className={styles.reference}
                x1={42}
                y1={196}
                x2={226}
                y2={12}
              />
              <text x="36" y="17" textAnchor="end" fill="currentColor">
                100%
              </text>
              <text x="36" y="200" textAnchor="end" fill="currentColor">
                0%
              </text>
              <text x="42" y="221" fill="currentColor">
                0%
              </text>
              <text x="226" y="221" textAnchor="end" fill="currentColor">
                100%
              </text>
              {buckets.map(({ confidence, accuracy }) =>
                accuracy === null ? null : (
                  <circle
                    key={confidence}
                    className={styles.point}
                    cx={plotX(confidence)}
                    cy={plotY(accuracy)}
                    r="4"
                  />
                ),
              )}
            </svg>
            <div>Confidence along the bottom, accuracy up the side.</div>
          </figure>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Confidence</th>
                <th scope="col">Correct</th>
                <th scope="col">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map(({ confidence, correct, total, accuracy }) => (
                <tr key={confidence}>
                  <th scope="row">{percent.format(confidence)}</th>
                  <td>
                    {total === 0 ? "No answers" : `${correct} out of ${total}`}
                  </td>
                  <td>{accuracy === null ? "—" : percent.format(accuracy)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Each dot groups answers with the same confidence. A dot on the
            diagonal means your accuracy matched how sure you felt. With only a
            few answers, one question can move a dot a lot.
          </p>
        </>
      ) : (
        <p>There are no scored answers with a confidence rating yet.</p>
      )}
      {!locked && !result?.complete && (
        <Button onClick={() => onComplete({ complete: true, value: null })}>
          Continue
        </Button>
      )}
    </div>
  );
}
