import { expect, test } from "vitest";
import { statementDemo } from "./demo";
import { completeStatements } from "./logic";

test("requires every judgment and awards credit for a fully correct set", () => {
  expect(completeStatements(statementDemo, [true, null])).toBeUndefined();
  expect(completeStatements(statementDemo, [true])).toBeUndefined();
  expect(completeStatements(statementDemo, [true, true])?.correct).toBe(false);
  expect(completeStatements(statementDemo, [true, false])?.correct).toBe(true);
});
