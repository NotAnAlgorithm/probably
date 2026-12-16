import type { CSSProperties } from "react";
import styles from "./styles.module.css";

export function ComparisonScale({
  label,
  prediction,
  actual,
  actualLabel,
  min,
  max,
  unit,
  maximumFractionDigits = 2,
  animate,
}: {
  label?: string;
  prediction: number;
  actual: number;
  actualLabel: string;
  min: number;
  max: number;
  unit: string;
  maximumFractionDigits?: number;
  animate?: boolean;
}) {
  const number = new Intl.NumberFormat("en", { maximumFractionDigits });
  function format(value: number) {
    const formatted = number.format(value);
    return unit === "%" ? formatted + "%" : (formatted + " " + unit).trimEnd();
  }
  const points = [
    { kind: "guess", value: prediction, text: "Your estimate" },
    { kind: "actual", value: actual, text: actualLabel },
  ];
  return (
    <figure className={styles.scale}>
      {label && <figcaption>{label}</figcaption>}
      <dl className={styles.values}>
        {points.map(({ kind, value, text }) => (
          <div key={kind}>
            <dt>
              <span
                className={styles.swatch}
                data-kind={kind}
                aria-hidden="true"
              />
              {text}
            </dt>
            <dd>{format(value)}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.track} aria-hidden="true">
        {points.map(({ kind, value }) => (
          <span
            key={kind}
            className={styles.marker}
            data-kind={kind}
            data-animate={animate ? "true" : undefined}
            style={
              {
                "--position": ((value - min) / (max - min)) * 100 + "%",
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className={styles.ticks} aria-hidden="true">
        {[0, 25, 50, 75, 100].map((tick) => (
          <span key={tick} style={{ insetInlineStart: tick + "%" }}>
            {format(min + ((max - min) * tick) / 100)}
          </span>
        ))}
      </div>
    </figure>
  );
}
