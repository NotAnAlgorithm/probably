// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LessonPlayer } from "../../engine/LessonPlayer";
import { deriveSeed } from "../../lib/prob/rng";
import {
  simulateDailyShares,
  summarizeDailyShares,
} from "../../lib/prob/samples";
import { smallSamplesLesson } from "./smallSamples";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("keeps the prediction distinct from the observed year and its long-run comparison", () => {
  const mounted = render(<LessonPlayer lesson={smallSamplesLesson} />);
  fireEvent.click(
    screen.getByRole("radio", { name: "About the same at both" }),
  );
  expect(
    screen.queryByRole("region", { name: "One simulated year" }),
  ).toBeNull();
  fireEvent.click(screen.getByRole("radio", { name: "Fairly sure (90%)" }));
  fireEvent.click(screen.getByRole("button", { name: "Lock in my answer" }));

  const currentSimulation = () =>
    screen.getByRole("region", { name: "One simulated year" });
  expect(
    within(currentSimulation()).getByText("5 out of 10 (50%)"),
  ).toBeDefined();
  expect(
    within(currentSimulation()).getByText("50 out of 100 (50%)"),
  ).toBeDefined();
  expect(
    within(currentSimulation()).queryByRole("button", { name: "One day" }),
  ).toBeNull();
  fireEvent.click(
    within(currentSimulation()).getByRole("button", {
      name: "Change one birth at each hospital",
    }),
  );
  expect(
    within(currentSimulation()).getByText(
      /6 out of 10 \(60%\), up 10 percentage points/,
    ),
  ).toBeDefined();
  expect(
    within(currentSimulation()).getByText(
      /51 out of 100 \(51%\), up 1 percentage point/,
    ),
  ).toBeDefined();
  expect(
    within(currentSimulation()).getByRole<HTMLButtonElement>("button", {
      name: "Continue",
    }).disabled,
  ).toBe(true);
  fireEvent.click(
    within(currentSimulation()).getByRole("button", {
      name: "One day",
    }),
  );
  expect(within(currentSimulation()).getAllByText(/Day 1:/)).toHaveLength(2);
  fireEvent.click(
    within(currentSimulation()).getByRole("button", { name: "25 days" }),
  );
  mounted.unmount();
  render(<LessonPlayer lesson={smallSamplesLesson} />);
  const simulation = currentSimulation();
  expect(within(simulation).getAllByText(/Day 26:/)).toHaveLength(2);
  fireEvent.click(
    within(simulation).getByRole("button", { name: "Full year" }),
  );
  const yearSeed = deriveSeed(smallSamplesLesson.seed, "simulate");
  const observed = [10, 100].map(
    (n, index) =>
      summarizeDailyShares(
        simulateDailyShares(n, 365, 0.5, deriveSeed(yearSeed, String(index))),
        0.6,
      ).above,
  );
  expect(observed[0]).toBeGreaterThan(observed[1]);
  expect(
    within(simulation).getByText(`${observed[0]} of 365 days`),
  ).toBeDefined();
  expect(
    within(simulation).getByText(`${observed[1]} of 365 days`),
  ).toBeDefined();
  expect(
    within(simulation).getAllByText("Counts by exact daily result"),
  ).toHaveLength(2);
  expect(within(simulation).getByText("5 of 10 (50%)")).toBeDefined();
  expect(within(simulation).queryByText(/through 52.5%/)).toBeNull();

  expect(screen.queryByText(/averages about 63 days/)).toBeNull();
  fireEvent.click(within(simulation).getByRole("button", { name: "Continue" }));
  const comparison = screen.getByRole("region", {
    name: "Which hospital swings more?",
  });
  expect(
    within(comparison).getByText(
      /averages about 63 days above 60% per year and the larger hospital about 6/,
    ),
  ).toBeDefined();
  expect(within(comparison).getByText(/You were 90% sure/)).toBeDefined();
});
