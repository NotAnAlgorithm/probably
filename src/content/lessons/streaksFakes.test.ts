import { expect, test } from "vitest";
import { longestRun, type Flip } from "../../lib/prob/coin";
import { authoredStreakRounds } from "./streaksFakes";

test("starts with two short-run examples", () => {
  expect(authoredStreakRounds).toHaveLength(3);
  for (const { fake } of authoredStreakRounds.slice(0, 2)) {
    expect(fake).toMatch(/^[HT]{30}$/);
    expect(longestRun([...fake] as Flip[])).toBeLessThanOrEqual(3);
    const switches = [...fake]
      .slice(1)
      .filter((flip, index) => flip !== fake[index]);
    expect(switches.length).toBeGreaterThanOrEqual(20);
  }
});

test("the final round defeats the longest-run shortcut", async () => {
  const { makeRound } = await import("../../widgets/SpotTheFake/logic");
  const { deriveSeed } = await import("../../lib/prob/rng");
  const round = makeRound(authoredStreakRounds[2], deriveSeed(308, "fake"), 2);
  expect(round.a).toHaveLength(30);
  expect(round.fakeRun).toBeGreaterThan(round.realRun);
});
