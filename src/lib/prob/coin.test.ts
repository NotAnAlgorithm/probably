import { describe, expect, test } from "vitest";
import {
  flips,
  longestRun,
  probabilityOfRunAtLeast,
  simulateLongestRuns,
  simulateStreaks,
} from "./coin";

describe("flips", () => {
  test("replays a fair coin sequence from a seed", () => {
    expect(flips(4, 42)).toEqual(["T", "H", "T", "T"]);
    expect(flips(30, 42)).toEqual(flips(30, 42));
    expect(flips(30, 43)).not.toEqual(flips(30, 42));
  });

  test("handles empty sequences and rejects fractional lengths", () => {
    expect(flips(0, 42)).toEqual([]);
    expect(() => flips(2.5, 42)).toThrow(RangeError);
  });
});

describe("longestRun", () => {
  test("counts streaks on either side, including runs at the end", () => {
    expect(longestRun(["H", "H", "T", "T", "T", "T"])).toBe(4);
    expect(longestRun(["H", "H", "H", "T", "H"])).toBe(3);
    expect(longestRun(["H", "T", "H", "T"])).toBe(1);
    expect(longestRun([])).toBe(0);
  });
});

describe("simulateLongestRuns", () => {
  test("keeps the actual first trials and locates their longest streaks", () => {
    const { examples, histogram } = simulateStreaks(6, 8, 42, 8);
    expect(examples[0].sequence).toEqual(flips(6, 42));
    const counts = Array(7).fill(0);
    for (const { sequence, streak } of examples) {
      expect(
        new Set(sequence.slice(streak.start, streak.start + streak.length))
          .size,
      ).toBe(1);
      counts[streak.length] += 1;
    }
    expect(counts).toEqual(histogram);
  });
  test("aggregates a reproducible set of trials by longest run length", () => {
    expect(simulateLongestRuns(6, 8, 42)).toEqual([0, 0, 5, 3, 0, 0, 0]);
    const histogram = simulateLongestRuns(30, 1000, 42);

    expect(histogram).toHaveLength(31);
    expect(histogram[0]).toBe(0);
    expect(histogram.reduce((total, count) => total + count, 0)).toBe(1000);
    expect(simulateLongestRuns(30, 1000, 42)).toEqual(histogram);
    expect(simulateLongestRuns(30, 1000, 43)).not.toEqual(histogram);
  });

  test("accepts zero trials and zero flips and rejects invalid trial counts", () => {
    expect(simulateLongestRuns(3, 0, 42)).toEqual([0, 0, 0, 0]);
    expect(simulateLongestRuns(0, 5, 42)).toEqual([5]);
    expect(() => simulateLongestRuns(3, -1, 42)).toThrow(RangeError);
  });
});

describe("probabilityOfRunAtLeast", () => {
  test("reproduces the exact fair-coin probabilities for 30 flips", () => {
    expect(probabilityOfRunAtLeast(30, 4)).toBe(7548013 / 8388608);
    expect(probabilityOfRunAtLeast(30, 5)).toBe(335808927 / 536870912);
  });

  test("handles exact-length, guaranteed, and impossible streaks", () => {
    expect(probabilityOfRunAtLeast(4, 4)).toBe(1 / 8);
    expect(probabilityOfRunAtLeast(3, 2)).toBe(3 / 4);
    expect(probabilityOfRunAtLeast(4, 1)).toBe(1);
    expect(probabilityOfRunAtLeast(0, 0)).toBe(1);
    expect(probabilityOfRunAtLeast(0, 1)).toBe(0);
    expect(probabilityOfRunAtLeast(3, 4)).toBe(0);
    expect(() => probabilityOfRunAtLeast(5, -1)).toThrow(RangeError);
  });
});
