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
import { streaksLesson } from "./streaks";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("keeps the learner's sequence and confidence through the simulation and comparison", () => {
  render(<LessonPlayer lesson={streaksLesson} />);
  const heads = screen.getByRole("button", { name: "Heads" });
  fireEvent.click(heads);
  fireEvent.click(heads);
  for (let index = 0; index < 28; index++) {
    fireEvent.keyDown(heads, { key: index % 2 ? "h" : "t" });
  }
  fireEvent.click(screen.getByRole("button", { name: "Lock in my sequence" }));
  fireEvent.change(screen.getByRole("slider"), { target: { value: "25" } });
  fireEvent.click(screen.getByRole("radio", { name: "Fairly sure (90%)" }));
  fireEvent.click(screen.getByRole("button", { name: "Lock in my guess" }));

  const simulation = screen.getByRole("region", {
    name: "Simulate 30 flips at a time",
  });
  for (const name of [
    "Simulate 30 flips",
    "Simulate another trial",
    "Simulate another trial",
    "Simulate the remaining 997 trials",
  ]) {
    fireEvent.click(within(simulation).getByRole("button", { name }));
  }
  expect(within(simulation).getByRole("status").textContent).toContain(
    "Your longest streak was 2.",
  );
  expect(
    screen.queryByRole("heading", {
      name: "How close was your estimate?",
    }),
  ).toBeNull();
  fireEvent.click(within(simulation).getByRole("button", { name: "Continue" }));

  const reveal = screen.getByRole("region", {
    name: "How close was your estimate?",
  });
  expect(within(reveal).getAllByText("25%")).toBeDefined();
  expect(
    within(reveal).getByText("You were 90% sure of your estimate."),
  ).toBeDefined();
  expect(
    within(reveal).getByText(/about 63% of 30-flip sequences/),
  ).toBeDefined();
});
