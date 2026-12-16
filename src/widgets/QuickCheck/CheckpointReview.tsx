import { useLayoutEffect, useRef } from "react";
import type { WidgetProps, WidgetResult } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import styles from "../widget.module.css";
import reviewStyles from "./QuickCheck.module.css";
import type { ReviewConfig, ReviewValue } from "./schema";

export function CheckpointReview({
  config,
  value,
  result,
  locked,
  context,
  onChange,
  onComplete,
}: WidgetProps<ReviewConfig, ReviewValue>) {
  const index = Math.min(value?.index ?? 0, config.items.length - 1);
  const item = config.items[index];
  const heading = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef(false);

  useLayoutEffect(() => {
    if (focusNext.current) {
      heading.current?.focus();
      focusNext.current = false;
    }
  }, [index]);

  if (locked || result?.complete)
    return (
      <details>
        <summary className={reviewStyles.summary}>
          Review all {config.items.length} answers
        </summary>
        <ol>
          {config.items.map((entry) => (
            <li key={entry.id}>
              <AnswerFeedback item={entry} answer={context.results[entry.id]} />
            </li>
          ))}
        </ol>
      </details>
    );

  return (
    <div className={styles.stack}>
      <h3 ref={heading} tabIndex={-1}>
        Answer {index + 1} of {config.items.length}
      </h3>
      <AnswerFeedback item={item} answer={context.results[item.id]} />
      <Button
        onClick={() => {
          if (index + 1 === config.items.length)
            onComplete({ complete: true, value: null });
          else {
            focusNext.current = true;
            onChange({ index: index + 1 });
          }
        }}
      >
        {index + 1 === config.items.length ? "See the summary" : "Next answer"}
      </Button>
    </div>
  );
}

function AnswerFeedback({
  item,
  answer,
}: {
  item: ReviewConfig["items"][number];
  answer?: WidgetResult;
}) {
  const choice = Array.isArray(answer?.value) ? answer.value[0] : answer?.value;
  const selected = item.options.find(({ id }) => id === String(choice))?.label;
  const correctAnswer = item.options.find(
    ({ id }) => id === item.answer,
  )?.label;

  return (
    <>
      <p>{item.prompt}</p>
      {answer?.counts && (
        <p>Your counts in order: {answer.counts.join(", ")}.</p>
      )}
      {selected && <p>Your answer: {selected}</p>}
      {answer?.confidence !== undefined && (
        <p>Confidence: {Math.round(answer.confidence * 100)}%</p>
      )}
      <FeedbackCallout
        title={answer?.correct === true ? "Correct" : "Incorrect"}
        tone={answer?.correct === true ? "correct" : undefined}
      >
        {answer?.correct !== true &&
          (selected === correctAnswer && answer?.counts ? (
            <p>The percentage matches. Check the counts that led to it.</p>
          ) : (
            <p>Correct answer: {correctAnswer}</p>
          ))}
        <p>{item.explanation}</p>
        {!answer?.correct && (answer?.confidence ?? 0) >= 0.9 && (
          <p>
            Which part surprised you? Try explaining what your answer counted
            before moving on.
          </p>
        )}
      </FeedbackCallout>
    </>
  );
}
