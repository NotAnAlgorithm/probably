import { describe, expect, test } from "vitest";
import { createRng, deriveSeed, shuffle } from "./rng";

describe("createRng", () => {
  test("replays the known Mulberry32 sequence for a seed", () => {
    const random = createRng(42);
    const replay = createRng(42);
    const expected = [
      0.6011037519201636, 0.44829055899754167, 0.8524657934904099,
      0.6697340414393693,
    ];

    expect(Array.from({ length: 4 }, random)).toEqual(expected);
    expect(Array.from({ length: 4 }, replay)).toEqual(expected);
  });

  test("generates values in [0, 1) and uses the low 32 bits of the seed", () => {
    const random = createRng(-1);
    const unsigned = createRng(0xffffffff);
    const draws = Array.from({ length: 128 }, random);

    expect(draws.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(draws).toEqual(Array.from({ length: 128 }, unsigned));
    expect(draws[0]).not.toBe(createRng(0)());
  });
});

describe("deriveSeed", () => {
  test("replays a step seed and distinguishes lesson seeds and step keys", () => {
    expect(deriveSeed(42, "histogram")).toBe(3555787735);
    expect(deriveSeed(42, "out-of-whom")).toBe(3008380039);
    expect(deriveSeed(43, "histogram")).toBe(3726266364);
  });

  test("normalizes the base seed even with an empty key", () => {
    expect(deriveSeed(-1, "")).toBe(deriveSeed(0xffffffff, ""));
    expect(deriveSeed(0, "")).toBe(0x811c9dc5);
  });
});

test("shuffles repeatably, preserves every item and leaves the input alone", () => {
  const items = [0, 1, 2, 3, 4, 5];
  const permuted = shuffle(items, 42);
  expect(permuted).toEqual([1, 0, 4, 5, 2, 3]);
  expect(shuffle(items, 42)).toEqual(permuted);
  expect(shuffle(items, 43)).not.toEqual(permuted);
  expect(items).toEqual([0, 1, 2, 3, 4, 5]);
  expect(shuffle([], 42)).toEqual([]);
});
