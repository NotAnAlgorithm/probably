import { expect, test } from "vitest";
import { fromTable } from "./conditional";

test("reproduces all three denominator choices for the flu and fever example", () => {
  const table = fromTable([
    [160, 40],
    [120, 680],
  ]);

  expect(table.total).toBe(1000);
  expect(table.rowTotals).toEqual([200, 800]);
  expect(table.columnTotals).toEqual([280, 720]);
  expect(table.cells[0][0]).toEqual({
    givenRow: { numerator: 160, denominator: 200, proportion: 0.8 },
    givenColumn: { numerator: 160, denominator: 280, proportion: 160 / 280 },
    joint: { numerator: 160, denominator: 1000, proportion: 0.16 },
  });
  expect(table.cells[1][1]).toEqual({
    givenRow: { numerator: 680, denominator: 800, proportion: 0.85 },
    givenColumn: { numerator: 680, denominator: 720, proportion: 680 / 720 },
    joint: { numerator: 680, denominator: 1000, proportion: 0.68 },
  });
});

test("distinguishes empty denominators from zero proportions", () => {
  const { cells } = fromTable([
    [0, 0],
    [3, 0],
  ]);
  const undefinedRatio = { numerator: 0, denominator: 0, proportion: null };
  const zeroRatio = { numerator: 0, denominator: 3, proportion: 0 };

  expect(cells[0][0].givenRow).toEqual(undefinedRatio);
  expect(cells[0][0].givenColumn).toEqual(zeroRatio);
  expect(cells[1][1].givenColumn).toEqual(undefinedRatio);
  expect(cells[1][1].joint).toEqual(zeroRatio);
  expect(
    fromTable([
      [0, 0],
      [0, 0],
    ]).cells[0][0].joint,
  ).toEqual(undefinedRatio);
});

test("rejects invalid cell counts and totals outside the safe integer range", () => {
  expect(() =>
    fromTable([
      [1, -1],
      [0, 0],
    ]),
  ).toThrow(RangeError);
  expect(() =>
    fromTable([
      [1.5, 0],
      [0, 0],
    ]),
  ).toThrow(RangeError);
  expect(() =>
    fromTable([
      [Number.MAX_SAFE_INTEGER, 1],
      [0, 0],
    ]),
  ).toThrow(RangeError);
});
