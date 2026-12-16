import type { Flip } from "../lib/prob/coin";
import styles from "./FlipSequence.module.css";

export function FlipSequence({
  sequence,
  label,
}: {
  sequence: readonly Flip[];
  label: string;
}) {
  return (
    <ol className={styles.sequence} aria-label={label} role="list">
      {sequence.map((flip, index) => (
        <li className={styles.flip} data-side={flip} key={index}>
          <span aria-hidden="true">{flip}</span>
          <span className={styles.spoken}>
            {flip === "H" ? "Heads" : "Tails"}
          </span>
        </li>
      ))}
    </ol>
  );
}
