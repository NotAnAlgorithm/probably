import { useLayoutEffect, useMemo, useRef } from "react";
import { countDailyShares, countNearShare } from "../../lib/prob/samples";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { SegmentedControl } from "../../ui/SegmentedControl";
import { Slider } from "../../ui/Slider";
import widgetStyles from "../widget.module.css";
import { DotPlot, formatPercent } from "./DotPlot";
import { SampleContrast } from "./SampleContrast";
import { groupShares, moveSampleSize, summarizeGroup } from "./logic";
import {
  sampleExplorerValueSchema,
  type SampleExplorerConfig,
  type SampleExplorerValue,
} from "./schema";
import styles from "./SampleExplorer.module.css";

const predictions = [
  { value: "narrower", label: "Narrower" },
  { value: "same", label: "About the same" },
  { value: "wider", label: "Wider" },
] as const;

export function SampleExplorer({
  config,
  value,
  result,
  locked,
  context,
  onChange,
  onComplete,
}: WidgetProps<SampleExplorerConfig, SampleExplorerValue>) {
  const saved = sampleExplorerValueSchema.safeParse(result?.value);
  const state = saved.success ? saved.data : value;
  const exploring = state?.phase === "explore" ? state : undefined;
  const { slider, groups, threshold, buildYear, workedExample } = config;
  const start = groups[0].n;
  const size = exploring?.size ?? start;
  const finished = locked || Boolean(result?.complete);
  const days = Math.max(...groups.map((group) => group.days));
  const daysShown =
    buildYear && !finished
      ? Math.min(days, state?.phase === "simulate" ? state.daysShown : 0)
      : days;
  const compared =
    finished ||
    daysShown > 0 ||
    (state?.phase === "simulate" && state.compared === true);
  const controls = useRef<HTMLDivElement>(null);
  const focusSlider = useRef(false);

  const baseline = useMemo(
    () => groups.map((group, index) => groupShares(group, context.seed, index)),
    [groups, context.seed],
  );
  const adjusted = useMemo(
    () =>
      size === start
        ? baseline[0]
        : groupShares({ ...groups[0], n: size }, context.seed, 0),
    [baseline, groups, start, size, context.seed],
  );
  const panels = useMemo(() => {
    if (slider)
      return [
        {
          label: "Your selected size",
          group: { ...groups[0], n: size },
          shares: adjusted,
        },
        { label: "Starting size", group: groups[0], shares: baseline[0] },
      ];
    return groups.map((group, index) => ({
      label: group.label,
      group,
      shares: baseline[index].slice(0, daysShown),
    }));
  }, [slider, groups, baseline, adjusted, size, daysShown]);
  const plots = useMemo(
    () => panels.map(({ shares }) => summarizeGroup(shares, threshold)),
    [panels, threshold],
  );
  const yearRows = useMemo(
    () =>
      buildYear
        ? Math.max(
            ...baseline.map((shares) => summarizeGroup(shares, threshold).rows),
          )
        : 1,
    [buildYear, baseline, threshold],
  );
  const rows = Math.max(yearRows, ...plots.map((plot) => plot.rows));
  const cutoff = formatPercent(threshold);
  const prediction = predictions.find(
    (entry) => entry.value === exploring?.prediction,
  );

  useLayoutEffect(() => {
    if (exploring && focusSlider.current) {
      controls.current?.querySelector<HTMLElement>("input, button")?.focus();
      focusSlider.current = false;
    }
  }, [exploring]);

  if (slider && !exploring && !finished) {
    const choice = state?.phase === "predict" ? state.prediction : undefined;
    return (
      <div className={widgetStyles.stack}>
        <SegmentedControl
          label={slider.prompt}
          options={predictions}
          value={choice}
          onChange={(prediction) => onChange({ phase: "predict", prediction })}
        />
        <Button
          disabled={choice === undefined}
          onClick={() => {
            if (choice === undefined) return;
            focusSlider.current = true;
            onChange({
              phase: "explore",
              prediction: choice,
              size: start,
              checked: false,
            });
          }}
        >
          Lock in my prediction
        </Button>
      </div>
    );
  }

  const showDays = (count: number) =>
    onChange({ phase: "simulate", daysShown: Math.min(days, count) });

  const comparison = workedExample && (
    <SampleContrast
      example={workedExample}
      groups={groups}
      compared={compared}
      onCompare={() =>
        onChange({ phase: "simulate", daysShown, compared: true })
      }
    />
  );

  if (comparison && !compared) {
    return <div className={widgetStyles.stack}>{comparison}</div>;
  }

  return (
    <div className={widgetStyles.stack}>
      {comparison}
      {buildYear && !finished && (
        <>
          <p>
            Add a day and see where its percentage lands. Add more days to see
            where the dots pile up.
          </p>
          <div className={styles.actions}>
            <Button
              disabled={daysShown >= days}
              onClick={() => showDays(daysShown + 1)}
            >
              One day
            </Button>
            <Button
              disabled={daysShown >= days}
              onClick={() => showDays(daysShown + 25)}
            >
              25 days
            </Button>
            <Button disabled={daysShown >= days} onClick={() => showDays(days)}>
              Full year
            </Button>
          </div>
        </>
      )}
      {slider && exploring && (
        <>
          {!finished && (
            <div ref={controls} className={widgetStyles.stretch}>
              {slider.sizes?.map((n) => (
                <Button
                  key={n}
                  aria-pressed={size === n}
                  onClick={() => onChange(moveSampleSize(exploring, n, start))}
                >
                  {n}
                </Button>
              ))}
              {(!slider.sizes || exploring.checked) && (
                <Slider
                  label={slider.label}
                  min={slider.min}
                  max={slider.max}
                  step={1}
                  unit=""
                  value={size}
                  onChange={(next) =>
                    onChange(moveSampleSize(exploring, next, start))
                  }
                />
              )}
            </div>
          )}
          <p>Your prediction: {prediction?.label.toLowerCase()}.</p>
          {!exploring.checked && !finished && (
            <p>
              Increase the group size and compare it with the starting plot.
              Look for how far the dots reach on either side of the middle.
            </p>
          )}
        </>
      )}
      {!buildYear && (
        <p>Each dot is one simulated day. Nearby percentages share a band.</p>
      )}
      <div className={styles.plots}>
        {panels.map(({ label, group, shares }, index) => {
          const plot = plots[index];
          const latest =
            buildYear && !finished && shares.length > 0
              ? shares.at(-1)
              : undefined;
          return (
            <figure className={styles.figure} key={index}>
              <figcaption>
                <strong>{label}</strong>
                <span> ({group.n} per day)</span>
              </figcaption>
              <div className={styles.key}>
                {group.p !== threshold && (
                  <span>
                    <i className={styles.centerKey} aria-hidden="true" />
                    {formatPercent(group.p)} model average
                  </span>
                )}
                <span>
                  <i className={styles.cutoffKey} aria-hidden="true" />
                  {cutoff}{" "}
                  {group.p === threshold
                    ? "model average and cutoff"
                    : "cutoff"}
                </span>
                <span>
                  <i className={styles.ring} aria-hidden="true" />
                  Day above {cutoff}
                </span>
              </div>
              <DotPlot
                plot={plot}
                rows={rows}
                threshold={threshold}
                center={group.p}
                highlightLatest={latest !== undefined}
              />
              <p className={styles.axisTitle}>{config.shareLabel}</p>
              <div role="status" aria-label={`${label} results`}>
                {latest !== undefined && (
                  <p>
                    <span className={styles.latestKey} aria-hidden="true" />
                    Day {shares.length}: {Math.round(latest * group.n)} of{" "}
                    {group.n} ({formatPercent(latest)}).
                  </p>
                )}
                {shares.length > 0 ? (
                  <p>
                    <strong>
                      {plot.above} of {shares.length} days
                    </strong>{" "}
                    above {cutoff}.
                    {plot.range && (
                      <>
                        {" "}
                        Daily shares ranged from {formatPercent(
                          plot.range.min,
                        )}{" "}
                        to {formatPercent(plot.range.max)}.
                      </>
                    )}
                  </p>
                ) : (
                  <p>Simulate a day to add the first dot.</p>
                )}
              </div>
              {slider && (
                <p>
                  <strong>
                    {countNearShare(shares, group.p, 0.05)} of {shares.length}{" "}
                    days
                  </strong>{" "}
                  within 5 percentage points of {formatPercent(group.p)}.
                </p>
              )}
              {shares.length > 0 && (
                <details className={styles.buckets}>
                  <summary>Counts by exact daily result</summary>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">Daily result</th>
                        <th scope="col">Days</th>
                      </tr>
                    </thead>
                    <tbody>
                      {countDailyShares(shares).map(([share, count]) => (
                        <tr key={share}>
                          <td>
                            {Math.round(share * group.n)} of {group.n} (
                            {formatPercent(share)})
                          </td>
                          <td>{count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              )}
            </figure>
          );
        })}
      </div>
      {slider && exploring?.checked && (
        <p>
          {exploring.prediction === "narrower"
            ? "You predicted the narrowing."
            : "The overall spread gets narrower."}{" "}
          <span>{slider.explanation}</span>
        </p>
      )}
      {buildYear && daysShown === days && (
        <p>
          In this simulated year,{" "}
          {panels
            .map(
              ({ label }, i) =>
                `the ${label.toLowerCase()} had ${plots[i].above}`,
            )
            .join(" and ")}{" "}
          days above {cutoff}. Another year can give different counts.
        </p>
      )}
      {!finished && (
        <Button
          disabled={Boolean(
            (slider && !exploring?.checked) || daysShown < days,
          )}
          onClick={() =>
            onComplete({ complete: true, value: exploring ?? null })
          }
        >
          Continue
        </Button>
      )}
    </div>
  );
}
