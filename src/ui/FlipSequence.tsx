import type { Flip } from "../lib/prob/coin";
import styles from "./FlipSequence.module.css";

export function FlipSequence({
  sequence,
  label,
  highlight,
}: {
  sequence: readonly Flip[];
  label: string;
  highlight?: { start: number; length: number };
}) {
  return (
    <ol className={styles.sequence} aria-label={label} role="list">
      {sequence.map((flip, index) => (
        <li
          className={styles.flip}
          data-side={flip}
          data-highlighted={
            highlight &&
            index >= highlight.start &&
            index < highlight.start + highlight.length
              ? true
              : undefined
          }
          key={index}
        >
          <span aria-hidden="true">{flip}</span>
          <span className={styles.spoken}>
            {flip === "H" ? "Heads" : "Tails"}
          </span>
        </li>
      ))}
    </ol>
  );
}
