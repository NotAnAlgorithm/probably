import { useLayoutEffect, useMemo, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { SegmentedControl } from "../../ui/SegmentedControl";
import { Slider } from "../../ui/Slider";
import widgetStyles from "../widget.module.css";
import { DotPlot, formatPercent } from "./DotPlot";
import { moveSampleSize, simulateGroup } from "./logic";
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
  const { slider, groups, threshold } = config;
  const start = groups[0].n;
  const size = exploring?.size ?? start;
  const finished = locked || Boolean(result?.complete);
  const controls = useRef<HTMLDivElement>(null);
  const focusSlider = useRef(false);

  const plots = useMemo(
    () =>
      groups.map((group, index) =>
        simulateGroup(
          index === 0 && slider ? { ...group, n: size } : group,
          threshold,
          context.seed,
          index,
        ),
      ),
    [groups, slider, size, threshold, context.seed],
  );
  const rows = Math.max(...plots.map((plot) => plot.rows));
  const cutoff = formatPercent(threshold);
  const prediction = predictions.find(
    (entry) => entry.value === exploring?.prediction,
  );

  useLayoutEffect(() => {
    if (exploring && focusSlider.current) {
      controls.current?.querySelector("input")?.focus();
      focusSlider.current = false;
    }
  }, [exploring]);

  if (slider && !exploring && !finished) {
    const choice = state?.prediction;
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

  return (
    <div className={widgetStyles.stack}>
      {slider && exploring && (
        <>
          {!finished && (
            <div ref={controls} className={widgetStyles.stretch}>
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
            </div>
          )}
          <p>Your prediction: {prediction?.label.toLowerCase()}.</p>
          {!exploring.checked && !finished && (
            <p>Increase the group size to check your prediction.</p>
          )}
        </>
      )}
      <p className={styles.legend}>
        <span className={styles.ring} aria-hidden="true" />
        One dot per day. A ring marks a day above {cutoff}.
      </p>
      <div className={styles.plots}>
        {plots.map((plot, index) => {
          const group = groups[index];
          return (
            <figure className={styles.figure} key={index}>
              <figcaption>
                <strong>{group.label}</strong>
                {!slider && <span> ({group.n} per day)</span>}
              </figcaption>
              <DotPlot plot={plot} rows={rows} threshold={threshold} />
              <p className={styles.axisTitle}>{config.shareLabel}</p>
              <p role="status" aria-label={`${group.label} results`}>
                <strong>
                  {plot.above} of {group.days} days
                </strong>{" "}
                above {cutoff}.{slider && ` With ${size} per day.`}
                {plot.range && (
                  <>
                    {" "}
                    Daily shares ranged from {formatPercent(
                      plot.range.min,
                    )} to {formatPercent(plot.range.max)}.
                  </>
                )}
              </p>
            </figure>
          );
        })}
      </div>
      {slider && exploring?.checked && <p>{slider.explanation}</p>}
      {!finished && (
        <Button
          disabled={Boolean(slider && !exploring?.checked)}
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
