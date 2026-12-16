import { useLayoutEffect, useRef } from "react";
import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { FeedbackCallout } from "../../ui/FeedbackCallout";
import { FlipSequence } from "../../ui/FlipSequence";
import { SegmentedControl } from "../../ui/SegmentedControl";
import widgetStyles from "../widget.module.css";
import { emptySpotTheFake, makeRound, recordPick } from "./logic";
import {
  spotTheFakePicksSchema,
  type SpotSide,
  type SpotTheFakeConfig,
  type SpotTheFakeValue,
} from "./schema";
import styles from "./styles.module.css";

const options = [
  { value: "a", label: "Sequence A" },
  { value: "b", label: "Sequence B" },
] as const;

type Round = ReturnType<typeof makeRound>;

function RoundFeedback({ round, pick }: { round: Round; pick: SpotSide }) {
  const label = round.realSide === "a" ? "Sequence A" : "Sequence B";
  return (
    <FeedbackCallout
      title={
        round.identical
          ? "The sequences match"
          : pick === round.realSide
            ? "Correct"
            : "Incorrect"
      }
      tone={pick === round.realSide && !round.identical ? "correct" : undefined}
    >
      <p>
        {label} came from the coin. The longest streak was {round.realRun} in
        the coin sequence and {round.fakeRun} in the made-up one.
      </p>
      <p>{round.explanation}</p>
    </FeedbackCallout>
  );
}

function PreviousRounds({
  rounds,
  picks,
}: {
  rounds: Round[];
  picks: SpotSide[];
}) {
  if (picks.length === 0) return null;
  return (
    <details className={styles.review}>
      <summary>Review your picks</summary>
      <ol>
        {picks.map((pick, index) => (
          <li key={index}>
            <RoundFeedback round={rounds[index]} pick={pick} />
          </li>
        ))}
      </ol>
    </details>
  );
}

export function SpotTheFake({
  config,
  value,
  result,
  context,
  locked,
  onChange,
  onComplete,
}: WidgetProps<SpotTheFakeConfig, SpotTheFakeValue>) {
  const draft = value ?? emptySpotTheFake;
  const rounds = config.rounds.map((round, index) =>
    makeRound(round, context.seed, index),
  );
  const savedPicks = spotTheFakePicksSchema.safeParse(result?.value);
  const picks = (savedPicks.success ? savedPicks.data : draft.picks).slice(
    0,
    rounds.length,
  );
  const checked =
    picks.length === rounds.length || (draft.reviewing && picks.length > 0);
  const roundIndex = Math.min(
    picks.length - Number(checked),
    rounds.length - 1,
  );
  const round = rounds[roundIndex];
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (checked ? feedback : heading).current?.focus();
  }, [checked, roundIndex]);

  if (locked || result?.complete) {
    const hits = picks.filter(
      (pick, index) =>
        rounds[index].realSide === pick || rounds[index].identical,
    ).length;
    return (
      <div className={widgetStyles.stack}>
        <p role="status">
          You picked the real sequence in{" "}
          <strong>
            {hits} out of {rounds.length}
          </strong>{" "}
          rounds.
        </p>
        <PreviousRounds rounds={rounds} picks={picks} />
      </div>
    );
  }

  return (
    <div className={widgetStyles.stack}>
      <h3 className={styles.heading} tabIndex={-1} ref={heading}>
        Round {roundIndex + 1} of {rounds.length}
      </h3>
      <div className={styles.pair}>
        {options.map(({ value: side, label }) => (
          <div key={side}>
            <p>{label}</p>
            <FlipSequence sequence={round[side]} label={label + " in order"} />
          </div>
        ))}
      </div>
      {checked ? (
        <>
          <div tabIndex={-1} ref={feedback} role="status">
            <RoundFeedback round={round} pick={picks[roundIndex]} />
          </div>
          {picks.length === rounds.length ? (
            <Button
              onClick={() => onComplete({ complete: true, value: picks })}
            >
              Continue
            </Button>
          ) : (
            <Button
              onClick={() => {
                moveFocus.current = true;
                onChange({ picks, reviewing: false });
              }}
            >
              Next round
            </Button>
          )}
        </>
      ) : (
        <>
          <SegmentedControl
            label="Which sequence came from a fair coin?"
            options={options}
            value={draft.selected}
            onChange={(selected) =>
              onChange({ picks, selected, reviewing: false })
            }
          />
          <Button
            disabled={!draft.selected}
            onClick={() => {
              moveFocus.current = true;
              onChange(recordPick({ ...draft, picks }));
            }}
          >
            Check my pick
          </Button>
        </>
      )}
      <PreviousRounds rounds={rounds} picks={picks.slice(0, roundIndex)} />
    </div>
  );
}
