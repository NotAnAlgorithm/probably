import { describe, expect, test } from "vitest";
import { pmf, sample, sampleMany, tailAtLeast } from "./binomial";

describe("pmf", () => {
  test("computes masses and normalizes at the largest pilot sample size", () => {
    expect(pmf(3, 2, 0.25)).toBeCloseTo(0.140625, 14);
    const total = Array.from({ length: 501 }, (_, k) =>
      pmf(500, k, 0.37),
    ).reduce((sum, value) => sum + value, 0);
    expect(total).toBeCloseTo(1, 12);
  });

  test("handles impossible counts and deterministic outcomes", () => {
    expect(pmf(0, 0, 0.5)).toBe(1);
    expect(pmf(10, -1, 0.5)).toBe(0);
    expect(pmf(10, 11, 0.5)).toBe(0);
    expect(pmf(10, 0, 0)).toBe(1);
    expect(pmf(10, 1, 0)).toBe(0);
    expect(pmf(10, 10, 1)).toBe(1);
    expect(pmf(10, 9, 1)).toBe(0);
  });
});

describe("tailAtLeast", () => {
  test("reproduces the strict hospital cutoffs and expected annual counts", () => {
    const smallHospital = tailAtLeast(10, 7, 0.5);
    const largeHospital = tailAtLeast(100, 61, 0.5);

    expect(smallHospital).toBeCloseTo(0.171875, 14);
    expect(largeHospital).toBeCloseTo(0.0176001001088524, 14);
    expect(Math.round(365 * smallHospital)).toBe(63);
    expect(Math.round(365 * largeHospital)).toBe(6);
  });

  test("computes both sides of the mode and preserves small upper tails", () => {
    expect(tailAtLeast(10, 2, 0.5)).toBeCloseTo(1013 / 1024, 14);
    expect(tailAtLeast(500, 1, 0.99)).toBe(1);
    expect(tailAtLeast(100, 100, 0.5) / 2 ** -100).toBeCloseTo(1, 12);
  });

  test("handles guaranteed and impossible events", () => {
    expect(tailAtLeast(10, -1, 0.5)).toBe(1);
    expect(tailAtLeast(10, 11, 0.5)).toBe(0);
    expect(tailAtLeast(10, 1, 0)).toBe(0);
    expect(tailAtLeast(10, 10, 1)).toBe(1);
    expect(tailAtLeast(0, 0, 0.5)).toBe(1);
    expect(tailAtLeast(0, 1, 0.5)).toBe(0);
  });
});

describe("seeded binomial sampling", () => {
  test("replays a draw or a series of draws", () => {
    expect(sample(4, 0.5, 42)).toBe(1);
    expect(sampleMany(2, 3, 0.5, 42)).toEqual([1, 0, 1]);
    expect(sampleMany(4, 20, 0.5, 42)).toEqual(sampleMany(4, 20, 0.5, 42));
    expect(sampleMany(4, 20, 0.5, 43)).not.toEqual(sampleMany(4, 20, 0.5, 42));
  });

  test("handles the endpoints and empty samples", () => {
    expect(sample(0, 0.5, 42)).toBe(0);
    expect(sample(5, 0, 42)).toBe(0);
    expect(sample(5, 1, 42)).toBe(5);
    expect(sampleMany(5, 0, 0.5, 42)).toEqual([]);
  });
});

test("rejects invalid trial counts, success counts, probabilities, and draws", () => {
  expect(() => pmf(-1, 0, 0.5)).toThrow(RangeError);
  expect(() => pmf(5, 0.5, 0.5)).toThrow(RangeError);
  expect(() => tailAtLeast(5, Infinity, 0.5)).toThrow(RangeError);
  expect(() => tailAtLeast(5, 1, 1.1)).toThrow(RangeError);
  expect(() => sample(5, NaN, 42)).toThrow(RangeError);
  expect(() => sampleMany(5, -1, 0.5, 42)).toThrow(RangeError);
});
