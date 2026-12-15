import { useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { ratioFromCounts } from "../../lib/prob/ratio";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import widgetStyles from "../widget.module.css";
import { countAttributes, peopleFor } from "./logic";
import type { IconArrayConfig } from "./schema";
import styles from "./IconArray.module.css";

const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function IconArray({
  config,
  value,
  onChange,
  onComplete,
  context,
  result,
  locked,
}: WidgetProps<IconArrayConfig, true>) {
  const people = peopleFor(config);
  const counts = countAttributes(people);
  const grouped = value === true || result?.value === true;
  const activeGroup = grouped ? config.groupBy : config.initialGroupBy;
  const showRegroup = config.groupBy && !grouped;
  const isComparison = config.initialGroupBy !== undefined;
  const topAction = isComparison && showRegroup;
  const summary = useRef<HTMLParagraphElement>(null);
  const focusSummary = useRef(false);

  useLayoutEffect(() => {
    if (grouped && focusSummary.current) {
      summary.current?.focus();
      focusSummary.current = false;
    }
  }, [grouped]);

  const ratio =
    activeGroup && ratioFromCounts(counts.both, counts[activeGroup]);
  const otherLabel = config.labels[activeGroup === "has" ? "positive" : "has"];
  const caption = (
    <figcaption className={styles.caption}>
      <CrowdLegend {...config.labels} />
      {isComparison && activeGroup && ratio ? (
        <p role="status" ref={summary} tabIndex={-1}>
          Top group: {config.labels[activeGroup]} (
          {number.format(ratio.denominator)}).
          <br />
          {ratio.proportion === null ? (
            "Nobody is in this group."
          ) : (
            <>
              <strong>
                {number.format(ratio.numerator)} out of{" "}
                {number.format(ratio.denominator)}
              </strong>{" "}
              in this group are also marked “{otherLabel}” (
              {percent.format(ratio.proportion)}).
            </>
          )}
          <br />
          Other group: {number.format(people.length - ratio.denominator)}.
        </p>
      ) : (
        <p role="status">
          Total: {number.format(people.length)}. {config.labels.has}:{" "}
          {number.format(counts.has)}. {config.labels.positive}:{" "}
          {number.format(counts.positive)}. Both: {number.format(counts.both)}.
          {activeGroup && ` Top group: ${config.labels[activeGroup]}.`}
        </p>
      )}
    </figcaption>
  );
  const action = !locked && !result?.complete && (
    <Button
      onClick={() => {
        if (showRegroup) {
          focusSummary.current = isComparison;
          onChange(true);
        } else {
          onComplete({ complete: true, value: grouped });
        }
      }}
    >
      {showRegroup ? (config.regroupLabel ?? "Group the dots") : "Continue"}
    </Button>
  );

  return (
    <div className={widgetStyles.stack}>
      {topAction && action}
      <figure className={styles.figure}>
        {isComparison && caption}
        <CrowdGrid
          people={people}
          seed={context.seed}
          groupBy={config.groupBy}
          initialGroupBy={config.initialGroupBy}
          grouped={grouped}
          highlight={
            config.highlight ?? (isComparison ? activeGroup : undefined)
          }
          animate={!context.reducedMotion}
        />
        {!isComparison && caption}
      </figure>
      {!topAction && action}
    </div>
  );
}
