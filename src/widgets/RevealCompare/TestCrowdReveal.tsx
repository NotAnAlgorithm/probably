import { estimateConfidence } from "../../ui/estimateConfidence";
import { ReasoningQuestion } from "../../ui/ReasoningQuestion";
import { useState, useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { summarizeTestCounts } from "../../lib/prob/bayes";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import { builtCrowdSchema } from "../../ui/crowdSchema";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import widgetStyles from "../widget.module.css";
import styles from "./styles.module.css";
import { ComparisonScale } from "./ComparisonScale";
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
  const [selected, select] = useState<number>();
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
      {!grouped && config.question && (
        <ReasoningQuestion
          question={config.question}
          selected={selected}
          onSelect={select}
        />
      )}
      {!grouped && !locked && (
        <Button
          disabled={
            !!config.question &&
            (selected === undefined ||
              !config.question.answers[selected]?.correct)
          }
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
          <ComparisonScale
            label={`Chance of having ${condition} after a positive test`}
            prediction={estimate}
            actual={ratio.proportion * 100}
            actualLabel="Crowd result"
            min={0}
            max={100}
            unit="%"
            maximumFractionDigits={1}
          />
          <FeedbackCallout title={misconception?.name}>
            {estimateStep?.confidence !== undefined && (
              <p>
                Confidence in your estimate:{" "}
                {estimateConfidence(estimateStep.confidence)}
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
