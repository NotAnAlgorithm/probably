import { createRng } from "./rng";
import { assertCount } from "./validation";

export type Flip = "H" | "T";

function drawFlips(length: number, random: () => number): Flip[] {
  return Array.from({ length }, () => (random() < 0.5 ? "H" : "T"));
}

/** Generates a reproducible sequence of fair coin flips. */
export function flips(length: number, seed: number): Flip[] {
  assertCount(length, "Flip count");
  return drawFlips(length, createRng(seed));
}

/** Finds the longest consecutive run of heads or tails in a sequence. */
export function longestStreak(sequence: readonly Flip[]) {
  let previous: Flip | undefined;
  let current = 0;
  let length = 0;
  let start = 0;

  for (const [index, flip] of sequence.entries()) {
    current = flip === previous ? current + 1 : 1;
    if (current > length) {
      length = current;
      start = index - current + 1;
    }
    previous = flip;
  }
  return { start, length };
}

export function longestRun(sequence: readonly Flip[]): number {
  return longestStreak(sequence).length;
}

/** Counts seeded trials by longest run length, using that length as the index. */
export function simulateLongestRuns(
  length: number,
  runs: number,
  seed: number,
): number[] {
  return simulateStreaks(length, runs, seed).histogram;
}

/** Counts trials and keeps the first few sequences for inspection. */
export function simulateStreaks(
  length: number,
  runs: number,
  seed: number,
  exampleCount = 0,
) {
  assertCount(length, "Flip count");
  assertCount(runs, "Trial count");
  assertCount(exampleCount, "Example count");

  const random = createRng(seed);
  const histogram = new Array<number>(length + 1).fill(0);
  const examples = [];
  for (let trial = 0; trial < runs; trial += 1) {
    const sequence = drawFlips(length, random);
    const streak = longestStreak(sequence);
    histogram[streak.length] += 1;
    if (trial < exampleCount) examples.push({ sequence, streak });
  }
  return { histogram, examples };
}

/** Computes the exact fair-coin run probability by recurrence. */
export function probabilityOfRunAtLeast(
  length: number,
  threshold: number,
): number {
  assertCount(length, "Flip count");
  assertCount(threshold, "Run threshold");

  if (threshold === 0) return 1;
  if (threshold > length) return 0;
  if (threshold === 1) return 1;

  // Track current run lengths 1 through threshold - 1 for sequences that
  // have yet to reach the threshold. The first flip starts a run of length 1.
  const unfinished = new Array<number>(threshold - 1).fill(0);
  unfinished[0] = 1;
  let reachedThreshold = 0;

  for (let flip = 1; flip < length; flip += 1) {
    reachedThreshold += unfinished[unfinished.length - 1] / 2;
    let switched = unfinished[0] / 2;
    for (let index = unfinished.length - 1; index > 0; index -= 1) {
      switched += unfinished[index] / 2;
      unfinished[index] = unfinished[index - 1] / 2;
    }
    unfinished[0] = switched;
  }

  return Math.min(1, reachedThreshold);
}
