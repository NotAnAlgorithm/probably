import { plotHeight, plotWidth, plotX, type summarizeGroup } from "./logic";
import styles from "./SampleExplorer.module.css";

const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});
export const formatPercent = (value: number) => percent.format(value);

export function DotPlot({
  plot,
  rows,
  threshold,
  center,
  highlightLatest,
}: {
  plot: ReturnType<typeof summarizeGroup>;
  rows: number;
  threshold: number;
  center: number;
  highlightLatest: boolean;
}) {
  const baseline = plotHeight - 1;
  const rowHeight = Math.min(4, (baseline - 4) / rows);
  const radius = Math.min(1.45, rowHeight * 0.36);
  const y = (row: number) => baseline - (row + 0.5) * rowHeight;
  const latest = highlightLatest ? plot.points.at(-1) : undefined;

  return (
    <div>
      <svg
        aria-hidden="true"
        className={styles.plot}
        viewBox={`0 0 ${plotWidth} ${plotHeight}`}
      >
        <line
          x1={plotX(0)}
          y1={baseline}
          x2={plotX(1)}
          y2={baseline}
          className={styles.axis}
        />
        {center !== threshold && (
          <line
            x1={plotX(center)}
            y1={2}
            x2={plotX(center)}
            y2={baseline}
            className={styles.center}
          />
        )}
        <line
          x1={plotX(threshold)}
          y1={2}
          x2={plotX(threshold)}
          y2={baseline}
          className={styles.cutoff}
        />
        {plot.points.map(({ x, row, above }, index) => (
          <circle
            key={index}
            cx={x}
            cy={y(row)}
            r={radius}
            className={above ? styles.above : styles.day}
          />
        ))}
        {latest && (
          <rect
            x={latest.x - 3}
            y={y(latest.row) - 3}
            width="6"
            height="6"
            className={styles.latest}
          />
        )}
      </svg>
      <div aria-hidden="true" className={styles.axisLabels}>
        <span>0%</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
