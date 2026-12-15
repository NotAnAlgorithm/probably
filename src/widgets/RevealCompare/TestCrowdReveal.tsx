import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { WidgetProps } from "../../engine/types";
import { summarizeTestCounts } from "../../lib/prob/bayes";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import { builtCrowdSchema } from "../../ui/crowdSchema";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import widgetStyles from "../widget.module.css";
import styles from "./styles.module.css";
import type { TestCrowdConfig } from "./schema";

const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function TestCrowdReveal({
  config,
  value,
  onChange,
  onComplete,
  context,
  result,
  locked,
}: WidgetProps<TestCrowdConfig, true>) {
  const grouped = value === true || Boolean(result?.complete);
  const summary = useRef<HTMLDivElement>(null);
  const focusSummary = useRef(false);

  useLayoutEffect(() => {
    if (grouped && focusSummary.current) {
      summary.current?.focus();
      focusSummary.current = false;
    }
  }, [grouped]);

  const earlier = context.results[config.crowdFrom];
  const crowd = builtCrowdSchema.safeParse(earlier?.value);
  const estimateStep = context.results[config.predictionFrom];
  const estimate = estimateStep?.value;
  if (!earlier?.complete || !crowd.success || typeof estimate !== "number") {
    return (
      <p>
        The earlier estimate or crowd is unavailable. Start over to rebuild the
        crowd.
      </p>
    );
  }

  const { n, seed, has, positive } = crowd.data;
  const people = crowdFromAttributes(n, { has, positive });
  const withCondition = people.filter((person) => person.has).length;
  const truePositives = people.filter(
    (person) => person.has && person.positive,
  ).length;
  const falsePositives = people.filter(
    (person) => !person.has && person.positive,
  ).length;
  const { chanceGivenPositive: ratio } = summarizeTestCounts({
    withCondition,
    withoutCondition: n - withCondition,
    truePositives,
    falsePositives,
  });
  const feedback = config.feedback.find(
    ({ range: [min, max] }) => estimate >= min && estimate <= max,
  );
  const misconception = feedback?.misconception
    ? context.misconceptions[feedback.misconception]
    : undefined;
  const condition = config.conditionName ?? "the condition";

  return (
    <div className={widgetStyles.stack}>
      {!grouped && (
        <p>
          Group everyone who tested positive so you can see how many of them
          have {condition}.
        </p>
      )}
      {!grouped && !locked && (
        <Button
          onClick={() => {
            focusSummary.current = true;
            onChange(true);
          }}
        >
          Group positive results
        </Button>
      )}
      <div
        role="status"
        ref={summary}
        tabIndex={-1}
        className={styles.crowdSummary}
      >
        {grouped &&
          (ratio.proportion === null ? (
            <p>Nobody tested positive.</p>
          ) : (
            <p>
              <strong className={widgetStyles.figure}>
                {ratio.numerator} out of {ratio.denominator}
              </strong>
              <br />
              {percent.format(ratio.proportion)} of the people who tested
              positive had {condition}.
            </p>
          ))}
      </div>
      <div className={styles.crowd} data-grouped={grouped}>
        <CrowdLegend {...config.labels} />
        <CrowdGrid
          people={people}
          seed={seed}
          groupBy="positive"
          grouped={grouped}
          animate={!context.reducedMotion}
        />
      </div>
      {grouped && ratio.proportion !== null && (
        <>
          <figure className={`${styles.scale} ${styles.crowdComparison}`}>
            <figcaption>
              Chance of having {condition} after a positive test
            </figcaption>
            <dl className={styles.values}>
              <div>
                <dt>
                  <span
                    className={styles.swatch}
                    data-kind="guess"
                    aria-hidden="true"
                  />
                  Your estimate
                </dt>
                <dd>{estimate}%</dd>
              </div>
              <div>
                <dt>
                  <span
                    className={styles.swatch}
                    data-kind="actual"
                    aria-hidden="true"
                  />
                  Crowd result
                </dt>
                <dd>{percent.format(ratio.proportion)}</dd>
              </div>
            </dl>
            <div
              className={`${styles.track} ${styles.sharedTrack}`}
              aria-hidden="true"
            >
              <span
                className={styles.marker}
                data-kind="guess"
                style={{ "--position": `${estimate}%` } as CSSProperties}
              />
              <span
                className={styles.marker}
                data-kind="actual"
                style={
                  {
                    "--position": `${ratio.proportion * 100}%`,
                  } as CSSProperties
                }
              />
            </div>
            <div className={styles.ends} aria-hidden="true">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </figure>
          <FeedbackCallout title={misconception?.name}>
            {estimateStep?.confidence !== undefined && (
              <p>
                You were {percent.format(estimateStep.confidence)} sure of your
                estimate.
              </p>
            )}
            {feedback ? (
              <p>{feedback.message}</p>
            ) : (
              <p>
                The positive result tells you which group to look at. Count how
                many people in that group have {condition}.
              </p>
            )}
          </FeedbackCallout>
        </>
      )}
      {grouped && !locked && !result?.complete && (
        <Button
          onClick={() =>
            onComplete({
              complete: true,
              value: null,
              misconceptionsShown: feedback?.misconception
                ? [feedback.misconception]
                : undefined,
            })
          }
        >
          Continue
        </Button>
      )}
    </div>
  );
}
