import { useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FlipSequence } from "../../ui/FlipSequence";
import widgetStyles from "../widget.module.css";
import { histogramFor, learnerRun } from "./logic";
import {
  simulationHistogramValueSchema,
  type SimulationHistogramConfig,
  type SimulationHistogramValue,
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
}: WidgetProps<SimulationHistogramConfig, SimulationHistogramValue>) {
  const savedRun = simulationHistogramValueSchema.safeParse(result?.value);
  const progress = savedRun.success ? savedRun.data : value;
  const run = typeof progress === "number" ? progress : 0;
  const showChart = typeof progress === "number";
  const { histogram, hits, examples } = useMemo(
    () => histogramFor(config, context.seed, run),
    [config, context.seed, run],
  );
  const mark = config.markFrom
    ? learnerRun(context.results[config.markFrom], config.params.length)
    : undefined;
  const chartSummary = useRef<HTMLParagraphElement>(null);
  const focusChart = useRef(false);

  useLayoutEffect(() => {
    if (showChart && focusChart.current) {
      chartSummary.current?.focus();
      focusChart.current = false;
    }
  }, [showChart]);

  if (!showChart) {
    const examplesShown =
      typeof progress === "object"
        ? Math.min(progress.examplesShown, examples.length)
        : 0;
    const example = examples[examplesShown - 1];
    const canShowExample = examplesShown < examples.length;
    const remaining = config.runs - examplesShown;
    return (
      <div className={widgetStyles.stack}>
        <p>
          In each trial, the computer flips a fair coin {config.params.length}{" "}
          times. Then we record the longest streak of heads or tails in that
          trial.
        </p>
        <div role="status">
          {example && (
            <p>
              Trial {examplesShown}. The longest streak was{" "}
              <strong>{example.streak.length} in a row</strong>. That adds one
              trial to the bar for {example.streak.length}. The outline shows
              where that streak first appeared, at flip{" "}
              {example.streak.start + 1}.
            </p>
          )}
        </div>
        {example && (
          <FlipSequence
            sequence={example.sequence}
            highlight={example.streak}
            label={`Flips in trial ${examplesShown}`}
          />
        )}
        {examplesShown > 1 && (
          <p>
            Longest streaks recorded so far:{" "}
            {examples
              .slice(0, examplesShown)
              .map(({ streak }) => streak.length)
              .join(", ")}
            .
          </p>
        )}
        {!locked && (
          <Button
            onClick={() => {
              if (canShowExample)
                onChange({ examplesShown: examplesShown + 1 });
              else {
                focusChart.current = true;
                onChange(0);
              }
            }}
          >
            {canShowExample
              ? examplesShown === 0
                ? `Simulate ${config.params.length} flips`
                : "Simulate another trial"
              : remaining > 0
                ? `Simulate the remaining ${number.format(remaining)} trials`
                : "Show the histogram"}
          </Button>
        )}
      </div>
    );
  }

  const maxCount = Math.max(...histogram);
  const magnitude = Math.max(1, 10 ** Math.floor(Math.log10(maxCount / 4)));
  const interval = Math.ceil(maxCount / 4 / magnitude) * magnitude;
  const chartMax = interval * 4;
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
          <strong>How long was the longest streak in each trial?</strong>
          <p role="status" ref={chartSummary} tabIndex={-1}>
            <strong className={widgetStyles.figure}>
              {number.format(hits)} out of {number.format(config.runs)}
            </strong>
            <br />
            trials had a streak of {config.threshold} or more.
            {mark !== undefined && <> Your longest streak was {mark}.</>}
          </p>
          Each trial goes in one bar, for its exact longest streak.{" "}
          {config.params.length >= 4 &&
            "A trial with a run of 3 and a run of 4 goes under 4 if nothing longer appears. "}
          A longest streak of 1 means the flips alternated from start to finish.
          <p>
            The dashed line shows where streaks of {config.threshold} or more
            begin.
            {mark !== undefined &&
              " The outline marks the bar for your longest streak."}
          </p>
        </figcaption>
        <span aria-hidden="true" className={styles.axisLabel}>
          Number of trials
        </span>
        <div className={styles.plot} aria-hidden="true">
          <div className={styles.countAxis}>
            {[4, 3, 2, 1, 0].map((tick) => (
              <span key={tick}>{number.format(tick * interval)}</span>
            ))}
          </div>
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
                        "--height": `${(count / chartMax) * 100}%`,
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
        <span aria-hidden="true" className={styles.streakAxisLabel}>
          Longest streak (flips in a row)
        </span>
        <details>
          <summary>Read the simulation counts</summary>
          <ul>
            {bins.map((count, index) => (
              <li key={index}>
                Longest streak of exactly {index + 1}: {number.format(count)}{" "}
                {count === 1 ? "trial" : "trials"}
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
