import { expect, test } from "vitest";
import { longestRun, type Flip } from "../../lib/prob/coin";
import { authoredStreakRounds } from "./streaksFakes";

test("uses three authored 30-flip fakes with frequent switches and short streaks", () => {
  expect(authoredStreakRounds).toHaveLength(3);
  for (const { fake } of authoredStreakRounds) {
    expect(fake).toMatch(/^[HT]{30}$/);
    expect(longestRun([...fake] as Flip[])).toBeLessThanOrEqual(3);
    const switches = [...fake]
      .slice(1)
      .filter((flip, index) => flip !== fake[index]);
    expect(switches.length).toBeGreaterThanOrEqual(20);
  }
});
