import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { ratioFromCounts } from "../../lib/prob/ratio";
import { Button } from "../../ui/Button";
import widgetStyles from "../widget.module.css";
import { formatPercent } from "./DotPlot";
import type { SampleExplorerConfig } from "./schema";
import styles from "./SampleExplorer.module.css";

export function SampleContrast({
  example,
  groups,
  compared,
  onCompare,
}: {
  example: NonNullable<SampleExplorerConfig["workedExample"]>;
  groups: SampleExplorerConfig["groups"];
  compared: boolean;
  onCompare: () => void;
}) {
  const feedback = useRef<HTMLParagraphElement>(null);
  const focusFeedback = useRef(false);

  useLayoutEffect(() => {
    if (compared && focusFeedback.current) {
      feedback.current?.focus();
      focusFeedback.current = false;
    }
  }, [compared]);

  return (
    <div className={widgetStyles.stack}>
      <p>{example.prompt}</p>
      <dl className={styles.contrast}>
        {groups.map(({ label, n }, index) => {
          const [before, after] = example.counts[index];
          const initial = ratioFromCounts(before, n).proportion ?? 0;
          const change = ratioFromCounts(after - before, n).proportion ?? 0;
          const current = compared ? after : before;
          return (
            <div key={index}>
              <dt>{label}</dt>
              <dd>
                <div className={styles.sampleBar} aria-hidden="true">
                  <span
                    className={styles.sampleFill}
                    style={
                      { "--initial": formatPercent(initial) } as CSSProperties
                    }
                  />
                  {compared && (
                    <span
                      className={styles.sampleChange}
                      style={
                        { "--change": formatPercent(change) } as CSSProperties
                      }
                    />
                  )}
                </div>
                {current} out of {n} (
                {formatPercent(ratioFromCounts(current, n).proportion ?? 0)})
                {compared && (
                  <>
                    , up {formatPercent(change).slice(0, -1)}{" "}
                    {change === 0.01 ? "percentage point" : "percentage points"}
                  </>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      {compared ? (
        <p ref={feedback} tabIndex={-1}>
          {example.explanation}
        </p>
      ) : (
        <Button
          onClick={() => {
            focusFeedback.current = true;
            onCompare();
          }}
        >
          {example.action}
        </Button>
      )}
    </div>
  );
}
