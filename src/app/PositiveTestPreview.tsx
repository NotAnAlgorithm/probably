import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { positiveTestPreview, previewTotals } from "../content/landing";
import { Button } from "../ui/Button";
import { CrowdGrid, CrowdLegend } from "../ui/CrowdGrid";
import { crowdFromAttributes } from "../ui/crowdLayout";
import { Slider } from "../ui/Slider";
import styles from "./Home.module.css";

const countFrom = (count: number, start = 0) =>
  Array.from({ length: count }, (_, index) => start + index);
const people = crowdFromAttributes(previewTotals.population, {
  has: countFrom(previewTotals.withCondition),
  positive: [
    ...countFrom(previewTotals.truePositives),
    ...countFrom(previewTotals.falsePositives, previewTotals.withCondition),
  ],
});
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function PositiveTestPreview() {
  const [guess, setGuess] = useState(0);
  const [locked, setLocked] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const result = previewTotals.chanceGivenPositive;

  useLayoutEffect(() => {
    if (locked) summary.current?.focus();
  }, [locked]);

  return (
    <section aria-labelledby="preview-question" className={styles.preview}>
      <h2 id="preview-question">{positiveTestPreview.title}</h2>
      <p>{positiveTestPreview.setup}</p>
      <p>{positiveTestPreview.rates}</p>
      {locked ? (
        <div className={styles.reveal}>
          <div ref={summary} tabIndex={-1} role="status">
            <p>Your guess was {guess}%.</p>
            {result.proportion === null ? (
              <p>Nobody tested positive.</p>
            ) : (
              <>
                <strong className={styles.figure}>
                  {result.numerator} out of {result.denominator}
                </strong>
                <p>
                  {percent.format(result.proportion)} of the people who tested
                  positive had {positiveTestPreview.conditionName}.
                </p>
              </>
            )}
          </div>
          <CrowdLegend
            has={positiveTestPreview.conditionLabel}
            positive="Tested positive"
          />
          <CrowdGrid people={people} seed={487} groupBy="positive" grouped />
          <Link className={styles.lessonLink} to="/learn/positive-test">
            See how the positive test works
          </Link>
        </div>
      ) : (
        <div className={styles.guess}>
          <Slider
            label={positiveTestPreview.question}
            min={0}
            max={100}
            step={1}
            unit="%"
            value={guess}
            onChange={setGuess}
          />
          <Button onClick={() => setLocked(true)}>Lock in my guess</Button>
        </div>
      )}
    </section>
  );
}
