import { useId, useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { CrowdGrid, CrowdLegend } from "../../ui/CrowdGrid";
import { crowdMarksSchema } from "../../ui/crowdSchema";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import widgetStyles from "../widget.module.css";
import styles from "./IconArrayBuilder.module.css";
import {
  applyStroke,
  attributesFor,
  eligiblePeople,
  emptyDraft,
  setCount,
} from "./logic";
import { type BuilderConfig, type BuilderValue } from "./schema";

export function IconArrayBuilder({
  config,
  context,
  value,
  result,
  locked,
  onChange,
  onComplete,
}: WidgetProps<BuilderConfig, BuilderValue>) {
  const draft = value ?? emptyDraft;
  const stageIndex = draft.completed.length;
  const stage = config.stages[stageIndex];
  const heading = useRef<HTMLHeadingElement>(null);
  const countId = useId();
  const focusStage = useRef(false);
  const gesture = useRef<{ draft: BuilderValue; erase: boolean } | null>(null);

  useLayoutEffect(() => {
    if (focusStage.current) {
      heading.current?.focus();
      focusStage.current = false;
    }
  }, [stageIndex]);

  const marked = attributesFor(config, [...draft.completed, draft.selected]);
  const saved = crowdMarksSchema.safeParse(result?.value);
  const displayed = saved.success ? saved.data : marked;
  const people = crowdFromAttributes(config.n, displayed);
  if (locked || result?.complete || !stage) {
    return (
      <figure className={styles.crowd}>
        <CrowdGrid people={people} seed={context.seed} />
        <figcaption>
          <CrowdLegend {...config.labels} />
          <p>
            {config.labels.has}: {displayed.has.length}.{" "}
            {config.labels.positive}: {displayed.positive.length}.
          </p>
        </figcaption>
      </figure>
    );
  }

  const eligible = eligiblePeople(people, stage.within);
  const count = draft.selected.length;
  const remaining = stage.target - count;
  const hints = draft.hintsShown ?? 0;
  const last = stageIndex + 1 === config.stages.length;
  const canFill =
    (!stage.hints || hints >= stage.hints.length) &&
    stage.fillAfter !== undefined &&
    draft.painted.length >= stage.fillAfter &&
    remaining > 0;
  const input = draft.typedCount ?? String(count);
  const typed = input.trim() === "" ? NaN : Number(input);

  return (
    <div className={widgetStyles.stack}>
      <div className={styles.instructions}>
        <h3 ref={heading} tabIndex={-1}>
          {stage.label}
        </h3>
        <p>
          Tap or drag to mark dots. To erase, start on a dot you marked in this
          stage. You can also enter a count.
        </p>
      </div>
      <p role="status">
        {stage.hints ? (
          <>
            {count} marked.{" "}
            {remaining === 0
              ? "Ready to continue."
              : count > 0
                ? "Check the group and the rate, then adjust your count."
                : ""}
          </>
        ) : (
          <>
            <strong>
              {count} of {stage.target} marked.
            </strong>{" "}
            {remaining < 0
              ? `Remove ${-remaining} to continue.`
              : remaining === 0
                ? "Ready to continue."
                : `${remaining} to go.`}
          </>
        )}
      </p>
      {stage.hints && remaining !== 0 && (
        <div>
          <div aria-live="polite">
            {stage.hints.slice(0, hints).map((hint) => (
              <p key={hint}>{hint}</p>
            ))}
          </div>
          {hints < stage.hints.length && (
            <Button
              onClick={() => onChange({ ...draft, hintsShown: hints + 1 })}
            >
              {hints ? "Next hint" : "Show a hint"}
            </Button>
          )}
        </div>
      )}
      <figure className={styles.crowd}>
        <CrowdGrid
          key={stageIndex}
          people={people}
          seed={context.seed}
          painting={{
            eligible,
            onStroke(ids, start) {
              if (start)
                gesture.current = {
                  draft,
                  erase: draft.selected.includes(ids[0]),
                };
              if (!gesture.current) return;
              const updated = applyStroke(
                gesture.current.draft,
                ids,
                gesture.current.erase,
              );
              gesture.current.draft = updated;
              onChange(updated);
            },
          }}
        />
        <figcaption>
          <CrowdLegend {...config.labels} />
        </figcaption>
      </figure>
      <form
        className={styles.count}
        onSubmit={(event) => {
          event.preventDefault();
          onChange(setCount(draft, typed, eligible));
        }}
      >
        <label htmlFor={countId}>Number to mark</label>
        <div>
          <input
            id={countId}
            type="number"
            step={1}
            min={0}
            max={eligible.size}
            required
            inputMode="numeric"
            value={input}
            onChange={(event) =>
              onChange({ ...draft, typedCount: event.currentTarget.value })
            }
          />
          <Button type="submit">Set count</Button>
        </div>
      </form>
      <div className={styles.actions}>
        {canFill && (
          <Button
            onClick={() => onChange(setCount(draft, stage.target, eligible))}
          >
            Fill the rest
          </Button>
        )}
        <Button
          disabled={remaining !== 0 || typed !== count}
          onClick={() => {
            if (last)
              onComplete({
                complete: true,
                value: { ...marked, n: config.n, seed: context.seed },
              });
            else {
              focusStage.current = true;
              onChange({
                ...emptyDraft,
                completed: [...draft.completed, draft.selected],
              });
            }
          }}
        >
          {last ? "Continue" : "Next group"}
        </Button>
      </div>
    </div>
  );
}
