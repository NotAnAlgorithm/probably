// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { statementDemo } from "./demo";
import { completeStatements } from "./logic";
import { StatementSet } from "./StatementSet";

afterEach(cleanup);

test("requires every judgment and awards credit for a fully correct set", () => {
  expect(completeStatements(statementDemo, [true, null])).toBeUndefined();
  expect(completeStatements(statementDemo, [true])).toBeUndefined();
  expect(completeStatements(statementDemo, [true, true])?.correct).toBe(false);
  expect(completeStatements(statementDemo, [true, false])?.correct).toBe(true);
});

test("renders the demo and shows explanations after checking", () => {
  const props = {
    config: statementDemo,
    value: undefined,
    onChange: vi.fn(),
    onComplete: vi.fn(),
    context: { seed: 1, results: {}, reducedMotion: true, misconceptions },
  };
  const { rerender } = render(<StatementSet {...props} locked={false} />);
  expect(screen.getAllByRole("radio")).toHaveLength(4);
  expect(
    screen.queryByText(statementDemo.statements[0].explanation),
  ).toBeNull();
  rerender(
    <StatementSet
      {...props}
      locked
      result={completeStatements(statementDemo, [true, true])}
    />,
  );
  expect(
    screen.getByText(statementDemo.statements[0].explanation),
  ).toBeDefined();
  expect(screen.getByText(/^Incorrect/)).toBeDefined();
});
