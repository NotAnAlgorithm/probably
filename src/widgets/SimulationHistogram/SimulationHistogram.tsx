import { useMemo, type CSSProperties } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import widgetStyles from "../widget.module.css";
import { histogramFor, learnerRun } from "./logic";
import {
  simulationHistogramValueSchema,
  type SimulationHistogramConfig,
} from "./schema";
import styles from "./styles.module.css";

const number = new Intl.NumberFormat("en");

export function SimulationHistogram({
  config,
  value,
  result,
  locked,
  onChange,
  onComplete,
  context,
}: WidgetProps<SimulationHistogramConfig, number>) {
  const savedRun = simulationHistogramValueSchema.safeParse(result?.value);
  const run = savedRun.success ? savedRun.data : (value ?? 0);
  const { histogram, hits } = useMemo(
    () => histogramFor(config, context.seed, run),
    [config, context.seed, run],
  );
  const mark = config.markFrom
    ? learnerRun(context.results[config.markFrom], config.params.length)
    : undefined;
  const maxCount = Math.max(...histogram);
  const lastBin = Math.max(
    mark ?? 1,
    config.threshold,
    histogram.reduce((last, count, index) => (count > 0 ? index : last), 0),
  );
  const bins = histogram.slice(1, lastBin + 1);

  return (
    <div className={widgetStyles.stack}>
      <figure className={styles.figure}>
        <figcaption>
          <strong>Longest streak in each sequence</strong>
          <p role="status">
            <strong className={widgetStyles.figure}>
              {number.format(hits)} out of {number.format(config.runs)}
            </strong>
            <br />
            sequences had a streak of {config.threshold} or more.
            {mark !== undefined && <> Your longest streak was {mark}.</>}
          </p>
          Taller bars mean more sequences. The dashed line marks{" "}
          {config.threshold} in a row.
          {mark !== undefined && " The outline marks your streak."}
        </figcaption>
        <div className={styles.plot} aria-hidden="true">
          {bins.map((count, index) => {
            const streak = index + 1;
            return (
              <div key={streak} className={styles.column}>
                <div
                  className={styles.barSpace}
                  data-marked={streak === mark}
                  data-threshold={streak === config.threshold}
                >
                  <span
                    className={styles.bar}
                    data-at-least={streak >= config.threshold}
                    style={
                      {
                        "--height": `${(count / maxCount) * 100}%`,
                      } as CSSProperties
                    }
                  />
                </div>
                {(lastBin <= 14 ||
                  streak === 1 ||
                  streak === lastBin ||
                  streak % 5 === 0) && (
                  <span className={styles.tick}>{streak}</span>
                )}
              </div>
            );
          })}
        </div>
        <details>
          <summary>Read the simulation counts</summary>
          <ul>
            {bins.map((count, index) => (
              <li key={index}>
                Streak of {index + 1}: {number.format(count)}{" "}
                {count === 1 ? "sequence" : "sequences"}
              </li>
            ))}
          </ul>
        </details>
      </figure>
      {!locked && !result?.complete && (
        <div className={styles.controls}>
          <Button onClick={() => onChange(run + 1)}>Run again</Button>
          <Button onClick={() => onComplete({ complete: true, value: run })}>
            Continue
          </Button>
        </div>
      )}
    </div>
  );
}
