import { ratioFromCounts, type CountRatio } from "./ratio";
import { assertCount } from "./validation";

export type TwoWayCounts = readonly [
  readonly [number, number],
  readonly [number, number],
];

interface CellRatios {
  joint: CountRatio;
  givenRow: CountRatio;
  givenColumn: CountRatio;
}

interface TableSummary {
  rowTotals: [number, number];
  columnTotals: [number, number];
  total: number;
  cells: [[CellRatios, CellRatios], [CellRatios, CellRatios]];
}

/** Computes totals and the joint, row, and column ratios for each table cell. */
export function fromTable(counts: TwoWayCounts): TableSummary {
  const [[topLeft, topRight], [bottomLeft, bottomRight]] = counts;
  for (const count of [topLeft, topRight, bottomLeft, bottomRight]) {
    assertCount(count, "Cell count");
  }

  const rowTotals: [number, number] = [
    topLeft + topRight,
    bottomLeft + bottomRight,
  ];
  const columnTotals: [number, number] = [
    topLeft + bottomLeft,
    topRight + bottomRight,
  ];
  const total = rowTotals[0] + rowTotals[1];
  assertCount(total, "Table total");

  function cell(row: 0 | 1, column: 0 | 1): CellRatios {
    const count = counts[row][column];
    return {
      joint: ratioFromCounts(count, total),
      givenRow: ratioFromCounts(count, rowTotals[row]),
      givenColumn: ratioFromCounts(count, columnTotals[column]),
    };
  }

  return {
    rowTotals,
    columnTotals,
    total,
    cells: [
      [cell(0, 0), cell(0, 1)],
      [cell(1, 0), cell(1, 1)],
    ],
  };
}
