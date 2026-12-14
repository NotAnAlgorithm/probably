import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import widgetStyles from "../widget.module.css";
import { countAttributes, peopleFor } from "./logic";
import type { IconArrayConfig } from "./schema";
import styles from "./IconArray.module.css";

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
  const groupLabel = config.groupBy && config.labels[config.groupBy];
  const showRegroup = groupLabel && !grouped;

  return (
    <div className={widgetStyles.stack}>
      <figure className={styles.figure}>
        <CrowdGrid
          people={people}
          seed={context.seed}
          groupBy={config.groupBy}
          grouped={grouped}
          highlight={config.highlight}
          animate={!context.reducedMotion}
        />
        <figcaption className={styles.caption}>
          <CrowdLegend {...config.labels} />
          <p role="status">
            Total: {people.length.toLocaleString("en")}. {config.labels.has}:{" "}
            {counts.has.toLocaleString("en")}. {config.labels.positive}:{" "}
            {counts.positive.toLocaleString("en")}. Both:{" "}
            {counts.both.toLocaleString("en")}.
            {grouped && groupLabel && ` Top group: ${groupLabel}.`}
          </p>
        </figcaption>
      </figure>
      {!locked && !result?.complete && (
        <Button
          onClick={() => {
            if (showRegroup) onChange(true);
            else onComplete({ complete: true, value: grouped });
          }}
        >
          {showRegroup ? "Group the dots" : "Continue"}
        </Button>
      )}
    </div>
  );
}
