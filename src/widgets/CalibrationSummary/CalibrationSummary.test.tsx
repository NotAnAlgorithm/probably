// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { CalibrationSummary } from "./CalibrationSummary";
import { calibrationSummaryDemo, calibrationSummaryDemoResults } from "./demo";

afterEach(cleanup);

test("shows the counts behind the plotted accuracy and distinguishes an empty bucket", () => {
  render(
    <CalibrationSummary
      config={calibrationSummaryDemo}
      context={{
        results: calibrationSummaryDemoResults,
        misconceptions,
        seed: 42,
        reducedMotion: true,
      }}
      value={undefined}
      locked={false}
      onChange={vi.fn()}
      onComplete={vi.fn()}
    />,
  );
  const table = within(screen.getByRole("table"));
  expect(table.getByRole("row", { name: "50% 1 out of 2 50%" })).toBeDefined();
  expect(table.getByRole("row", { name: "90% 0 out of 1 0%" })).toBeDefined();
  expect(table.getByRole("row", { name: "99% No answers —" })).toBeDefined();
});
