import { expect, test } from "vitest";
import { flips } from "../../lib/prob/coin";
import { deriveSeed } from "../../lib/prob/rng";
import { spotTheFakeDemo } from "./demo";
import { makeRound, recordPick } from "./logic";

test("pairs the authored fake with reproducible fair flips of the same length", () => {
  const config = spotTheFakeDemo.rounds[0];
  const round = makeRound(config, 42, 0);
  const real = flips(config.fake.length, deriveSeed(42, "round-0"));
  expect(round[round.realSide]).toEqual(real);
  expect(round[round.realSide === "a" ? "b" : "a"].join("")).toBe(config.fake);
  expect(makeRound(config, 42, 0)).toEqual(round);
});

test("records a submitted pick once before review", () => {
  const first = recordPick({ picks: [], selected: "a", reviewing: false });
  expect(first).toEqual({ picks: ["a"], reviewing: true });
  expect(recordPick(first)).toBe(first);
});
