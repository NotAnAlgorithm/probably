import { laneHeight, plotWidth, plotX, type simulateGroup } from "./logic";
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
}: {
  plot: ReturnType<typeof simulateGroup>;
  rows: number;
  threshold: number;
}) {
  const baseline = rows * laneHeight + 4;

  return (
    <div>
      <svg
        aria-hidden="true"
        className={styles.plot}
        viewBox={`0 0 ${plotWidth} ${baseline + 1}`}
      >
        <line
          x1={plotX(0)}
          y1={baseline}
          x2={plotX(1)}
          y2={baseline}
          className={styles.axis}
        />
        <line
          x1={plotX(threshold)}
          y1={0}
          x2={plotX(threshold)}
          y2={baseline}
          className={styles.cutoff}
        />
        {plot.points.map(({ x, row, above }, index) => (
          <circle
            key={index}
            cx={x}
            cy={baseline - (row + 0.5) * laneHeight}
            r={1.45}
            className={above ? styles.above : styles.day}
          />
        ))}
      </svg>
      <div aria-hidden="true" className={styles.axisLabels}>
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
