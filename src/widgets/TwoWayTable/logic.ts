import type { MisconceptionId } from "../../content/misconceptions";
import type { fromTable } from "../../lib/prob/conditional";
import type { TableCell, TableGroup, TableQuestion } from "./schema";

type Table = ReturnType<typeof fromTable>;

export function groupSize(table: Table, group: TableGroup) {
  switch (group) {
    case "row-0":
      return table.rowTotals[0];
    case "row-1":
      return table.rowTotals[1];
    case "column-0":
      return table.columnTotals[0];
    case "column-1":
      return table.columnTotals[1];
    case "all":
      return table.total;
  }
}

export function ratioAt(
  table: Table,
  group: TableGroup,
  [row, col]: TableCell,
) {
  const cell = table.cells[row][col];
  if (group === "all") return cell.joint;
  if (group === `row-${row}`) return cell.givenRow;
  if (group === `column-${col}`) return cell.givenColumn;
}

export function checkSelection(
  question: TableQuestion,
  group: TableGroup,
  cell: TableCell,
):
  | { correct: true }
  | {
      correct: false;
      part: "group" | "cell";
      misconception?: MisconceptionId;
    } {
  if (group !== question.group) {
    const misconception =
      group === "all"
        ? "grand-total-denominator"
        : question.group !== "all" &&
            group.startsWith("row") !== question.group.startsWith("row")
          ? "inverse-conditional"
          : undefined;
    return { correct: false, part: "group", misconception };
  }
  return cell[0] === question.cell[0] && cell[1] === question.cell[1]
    ? { correct: true }
    : { correct: false, part: "cell" };
}
