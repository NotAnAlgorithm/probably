import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import widgetStyles from "../widget.module.css";
import type { ComparisonConfig, QuickCheckValue } from "./schema";
import styles from "./CheckpointComparison.module.css";

export function CheckpointComparison({
  config,
  context,
  result,
  locked,
  onComplete,
}: WidgetProps<ComparisonConfig, QuickCheckValue>) {
  const { baseline, results, misconceptions } = context;
  const pairs = config.baselineItems.map((pre) => ({
    pre,
    post: config.items.find((item) => item.pair === pre.id),
  }));
  const matched = pairs.flatMap(({ pre, post }) => {
    const selected = baseline?.[pre.id];
    const correct = post && results[post.id]?.correct;
    return selected &&
      pre.options.some(({ id }) => id === selected) &&
      correct !== undefined
      ? [{ id: pre.id, before: selected === pre.answer, after: correct }]
      : [];
  });
  const misses = config.items.filter(
    ({ id }) => results[id]?.correct === false,
  );

  return (
    <div className={widgetStyles.stack}>
      {matched.length === pairs.length ? (
        <>
          {context.baselineTiming !== "early" && (
            <p>
              {context.baselineTiming === "late"
                ? "You started the quick check after beginning the course."
                : "We couldn’t verify when you started the quick check."}{" "}
              These scores compare two attempts and may include earlier
              practice.
            </p>
          )}
          <p>
            You got {matched.filter(({ before }) => before).length} out of{" "}
            {matched.length} right on the quick check, and{" "}
            {matched.filter(({ after }) => after).length} right on the matching
            checkpoint questions.
          </p>
          <p>
            Each row covers one question per attempt. Use it to choose what to
            revisit.
          </p>
          <table className={styles.table}>
            <caption>Matching questions</caption>
            <thead>
              <tr>
                <th scope="col">Idea</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
              </tr>
            </thead>
            <tbody>
              {matched.map(({ id, before, after }) => (
                <tr key={id}>
                  <th scope="row">{misconceptions[id].name}</th>
                  <td>{before ? "Correct" : "Incorrect"}</td>
                  <td>{after ? "Correct" : "Incorrect"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>
          This checkpoint started without a completed quick check. Your answer
          review and confidence summary are available above.
        </p>
      )}
      {misses.length > 0 && (
        <div>
          <h3>What to revisit</h3>
          <ol className={styles.revisit}>
            {misses.map(({ id, prompt, revisit }) => (
              <li key={id}>
                <p>{prompt}</p>
                <a
                  href={`#/learn/${encodeURIComponent(revisit.slug)}?step=${encodeURIComponent(revisit.step)}`}
                >
                  Revisit {revisit.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      {!locked && !result?.complete && (
        <Button onClick={() => onComplete({ complete: true, value: null })}>
          Read the recap
        </Button>
      )}
    </div>
  );
}
