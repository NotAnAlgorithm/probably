import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FlipSequence } from "../../ui/FlipSequence";
import widgetStyles from "../widget.module.css";
import { addFlip, finishSequence, undoFlip } from "./logic";
import type { SequenceBuilderConfig, SequenceBuilderValue } from "./schema";
import styles from "./styles.module.css";

export function SequenceBuilder({
  config,
  value,
  result,
  locked,
  onChange,
  onComplete,
}: WidgetProps<SequenceBuilderConfig, SequenceBuilderValue>) {
  const sequence = (value ?? []).slice(0, config.length);
  const complete = locked || Boolean(result?.complete);
  const submission = finishSequence(sequence, config.length);
  const run = result?.value;
  const lastFlip = sequence.at(-1);
  return (
    <div className={widgetStyles.stack}>
      {!complete && (
        <div
          role="group"
          aria-label="Enter coin flips"
          className={styles.controls}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const key = event.key.toUpperCase();
            if (key !== "H" && key !== "T") return;
            event.preventDefault();
            onChange(addFlip(sequence, key, config.length));
          }}
        >
          <Button
            disabled={Boolean(submission)}
            onClick={() => onChange(addFlip(sequence, "H", config.length))}
          >
            Heads
          </Button>
          <Button
            disabled={Boolean(submission)}
            onClick={() => onChange(addFlip(sequence, "T", config.length))}
          >
            Tails
          </Button>
          <Button
            disabled={sequence.length === 0}
            onClick={() => onChange(undoFlip(sequence))}
          >
            Undo flip
          </Button>
        </div>
      )}
      {!complete && (
        <>
          <p className={styles.hint}>
            With the controls focused, you can also press H or T.
          </p>
          <p role="status">
            {sequence.length} of {config.length} flips.
            {lastFlip &&
              (lastFlip === "H"
                ? " Last flip was heads."
                : " Last flip was tails.")}
          </p>
        </>
      )}
      {sequence.length > 0 && (
        <FlipSequence sequence={sequence} label="Your sequence in order" />
      )}
      {complete ? (
        typeof run === "number" && (
          <p role="status">
            Longest streak: <strong>{run}</strong>{" "}
            {run === 1 ? "flip" : "flips"} in a row.
          </p>
        )
      ) : (
        <Button
          disabled={!submission}
          onClick={() => submission && onComplete(submission)}
        >
          Lock in my sequence
        </Button>
      )}
    </div>
  );
}
