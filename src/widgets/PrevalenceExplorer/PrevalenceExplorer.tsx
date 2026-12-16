import { useLayoutEffect, useMemo, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import { Slider } from "../../ui/Slider";
import widgetStyles from "../widget.module.css";
import {
  crowdFor,
  denominatorAt,
  exploreAt,
  frequenciesAt,
  prevalenceScale,
  startExploring,
} from "./logic";
import {
  prevalenceStep,
  prevalenceValueSchema,
  type PrevalenceConfig,
  type PrevalenceValue,
} from "./schema";
import styles from "./PrevalenceExplorer.module.css";

const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});
const denominatorFormat = new Intl.NumberFormat("en", {
  maximumFractionDigits: 2,
});
const oneIn = (denominator: number) =>
  `1 in ${denominatorFormat.format(denominator)}`;

// Numeric labels stay in sync with the count used to make the crowd.
export function PrevalenceExplorer({
  config,
  value,
  context,
  result,
  locked,
  onChange,
  onComplete,
}: WidgetProps<PrevalenceConfig, PrevalenceValue>) {
  const scale = useMemo(
    () => prevalenceScale(config.predictAt),
    [config.predictAt],
  );
  const saved = prevalenceValueSchema.safeParse(result?.value);
  const state = saved.success ? saved.data : value;
  const finished = locked || Boolean(result?.complete);
  const exploring = state?.phase === "explore";
  const condition = config.conditionName ?? "the condition";
  const focusSlider = useRef(false);
  const controls = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (exploring && focusSlider.current) {
      controls.current?.querySelector("input")?.focus();
      focusSlider.current = false;
    }
  }, [exploring]);

  if (state?.phase !== "explore") {
    const estimate = state?.estimate ?? 0;
    return (
      <div className={widgetStyles.stack}>
        <p>
          Suppose <strong>{oneIn(config.predictAt)}</strong> people have{" "}
          {condition} and the test works the same way. Of the people who test
          positive, what percentage would have it?
        </p>
        <div className={widgetStyles.stretch}>
          <Slider
            label="Your estimate"
            min={0}
            max={100}
            step={1}
            unit="%"
            value={estimate}
            onChange={(next) => onChange({ phase: "predict", estimate: next })}
          />
        </div>
        {!state && (
          <Button onClick={() => onChange({ phase: "predict", estimate: 0 })}>
            Use 0% as my estimate
          </Button>
        )}
        <Button
          disabled={!state}
          onClick={() => {
            focusSlider.current = true;
            onChange(startExploring(estimate, config.predictAt));
          }}
        >
          Lock in my estimate
        </Button>
      </div>
    );
  }

  const position = state.position;
  const denominator = denominatorAt(scale, position);
  const totals = frequenciesAt(config, denominator);
  const ratio = totals.chanceGivenPositive;
  const comparison =
    state.checkedPrediction && denominator !== config.predictAt
      ? frequenciesAt(config, config.predictAt).chanceGivenPositive
      : undefined;

  return (
    <div className={widgetStyles.stack}>
      {!finished && (
        <div ref={controls} className={styles.controls}>
          <p>
            The base rate is how common the condition is before testing. The
            crowd rounds to whole people.
          </p>
          <div>
            {[...new Set([1000, 100, 20, config.predictAt, 2])]
              .filter((n) => scale.includes(n))
              .map((n) => (
                <Button
                  key={n}
                  aria-pressed={denominator === n}
                  onClick={() =>
                    onChange(
                      exploreAt(
                        state,
                        scale.indexOf(n) * prevalenceStep,
                        scale,
                        config.predictAt,
                      ),
                    )
                  }
                >
                  {oneIn(n)}
                </Button>
              ))}
          </div>
          <Slider
            label={`How common is ${condition}?`}
            min={0}
            max={100}
            step={prevalenceStep}
            unit=""
            value={position}
            formatValue={(position) => oneIn(denominatorAt(scale, position))}
            tick={{
              value: scale.indexOf(config.predictAt) * prevalenceStep,
              label: oneIn(config.predictAt),
            }}
            onChange={(index) =>
              onChange(exploreAt(state, index, scale, config.predictAt))
            }
          />
          <div className={styles.ends} aria-hidden="true">
            <span>1 in 1,000</span>
            <span>1 in 2</span>
          </div>
        </div>
      )}
      {finished && <p>Prevalence: {oneIn(denominator)}.</p>}
      <p>
        Your estimate at {oneIn(config.predictAt)}:{" "}
        <strong>{state.estimate}%</strong>.
      </p>
      {!state.checkedPrediction && (
        <p>
          Select or move the slider to {oneIn(config.predictAt)} to check your
          estimate.
        </p>
      )}
      {comparison && (
        <p>
          {comparison.proportion === null
            ? `At ${oneIn(config.predictAt)}, nobody tested positive.`
            : `At ${oneIn(config.predictAt)}, ${percent.format(comparison.proportion)} of people who tested positive had ${condition}.`}
        </p>
      )}
      <div role="status" aria-label="Test results" className={styles.summary}>
        {ratio.proportion === null ? (
          <p>Nobody tested positive.</p>
        ) : (
          <>
            <p>
              <strong className={widgetStyles.figure}>
                {number.format(ratio.numerator)} out of{" "}
                {number.format(ratio.denominator)}
              </strong>
            </p>
            <p>
              {percent.format(ratio.proportion)} of people who tested positive
              had {condition}.
            </p>
          </>
        )}
        <p>
          {number.format(totals.withCondition)} of{" "}
          {number.format(totals.population)} people have {condition}.{" "}
          {number.format(totals.truePositives)} true positives and{" "}
          {number.format(totals.falsePositives)} false positives.
        </p>
      </div>
      <div className={styles.crowd}>
        <CrowdLegend has={`With ${condition}`} positive="Tested positive" />
        <CrowdGrid people={crowdFor(totals)} seed={context.seed} />
      </div>
      {!finished && (
        <Button
          disabled={!state.checkedPrediction}
          onClick={() => onComplete({ complete: true, value: state })}
        >
          Continue
        </Button>
      )}
    </div>
  );
}
