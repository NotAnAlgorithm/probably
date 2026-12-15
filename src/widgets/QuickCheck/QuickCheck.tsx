import { useId, useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { SegmentedControl } from "../../ui/SegmentedControl";
import styles from "../widget.module.css";
import { nextCheckItem } from "./logic";
import type {
  PreCheckConfig,
  PreCheckValue,
  QuickCheckConfig,
  QuickCheckValue,
} from "./schema";
import { CheckpointComparison } from "./CheckpointComparison";
import { CheckpointReview } from "./CheckpointReview";

export function QuickCheck({
  config,
  value,
  ...props
}: WidgetProps<QuickCheckConfig, QuickCheckValue>) {
  if (config.mode === "pre") {
    return (
      <PreCheck
        {...props}
        config={config}
        value={value && "answers" in value ? value : undefined}
      />
    );
  }
  if (config.view === "comparison")
    return <CheckpointComparison {...props} config={config} value={value} />;
  return (
    <CheckpointReview
      {...props}
      config={config}
      value={value && "index" in value ? value : undefined}
    />
  );
}

function PreCheck({
  config,
  value,
  result,
  locked,
  onChange,
  onComplete,
}: WidgetProps<PreCheckConfig, PreCheckValue>) {
  const answers = value?.answers ?? {};
  const index = nextCheckItem(config.items, answers);
  const item = config.items[index];
  const heading = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef(false);
  const id = useId();
  const selected = item?.options.find(({ id }) => id === value?.selected)?.id;

  useLayoutEffect(() => {
    if (focusNext.current) {
      heading.current?.focus();
      focusNext.current = false;
    }
  }, [index]);

  if (locked || result?.complete || !item)
    return <p>Your quick check is complete.</p>;

  return (
    <form
      className={styles.stack}
      aria-labelledby={id}
      onSubmit={(event) => {
        event.preventDefault();
        if (!selected) return;
        const next = { ...answers, [item.id]: selected };
        if (nextCheckItem(config.items, next) === -1) {
          onComplete({ complete: true, value: next });
        } else {
          focusNext.current = true;
          onChange({ answers: next });
        }
      }}
    >
      <h3 ref={heading} id={id} tabIndex={-1}>
        Question {index + 1} of {config.items.length}
      </h3>
      <SegmentedControl
        label={item.prompt}
        options={item.options.map(({ id, label }) => ({ value: id, label }))}
        value={selected}
        onChange={(option) => onChange({ answers, selected: option })}
        stacked
      />
      <Button type="submit" disabled={!selected}>
        {index + 1 === config.items.length
          ? "Finish quick check"
          : "Next question"}
      </Button>
    </form>
  );
}
