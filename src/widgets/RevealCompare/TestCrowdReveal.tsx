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

  return (
    <div className={widgetStyles.stack}>
      {!grouped && (
        <p>
          Pull the positive results together. Then count how many of those
          people have the condition.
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
              positive had the condition.
            </p>
          ))}
      </div>
      <div className={styles.crowd}>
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
          <p>
            Your estimate: <strong>{estimate}%</strong>. Answer:{" "}
            <strong>{percent.format(ratio.proportion)}</strong>.
          </p>
          <div className={styles.scale} aria-hidden="true">
            <div className={`${styles.track} ${styles.sharedTrack}`}>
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
                    "--position": percent.format(ratio.proportion),
                  } as CSSProperties
                }
              />
            </div>
            <div className={styles.ends}>
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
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
                Start with the people who tested positive. They’re the group the
                question asks about.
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
