import { flips, longestRun, type Flip } from "../../lib/prob/coin";
import { deriveSeed } from "../../lib/prob/rng";
import type { SpotRound, SpotSide, SpotTheFakeValue } from "./schema";

export const emptySpotTheFake: SpotTheFakeValue = {
  picks: [],
  reviewing: false,
};

export function makeRound(round: SpotRound, seed: number, index: number) {
  const fake = [...round.fake].map((value): Flip =>
    value === "H" ? "H" : "T",
  );
  const real = flips(fake.length, deriveSeed(seed, `round-${index}`));
  const realSide: SpotSide =
    flips(1, deriveSeed(seed, `side-${index}`))[0] === "H" ? "a" : "b";
  return {
    a: realSide === "a" ? real : fake,
    b: realSide === "b" ? real : fake,
    realSide,
    identical: real.join("") === round.fake,
    realRun: longestRun(real),
    fakeRun: longestRun(fake),
    explanation: round.explanation,
  };
}

export function recordPick(value: SpotTheFakeValue): SpotTheFakeValue {
  if (!value.selected || value.reviewing) return value;
  return { picks: [...value.picks, value.selected], reviewing: true };
}
