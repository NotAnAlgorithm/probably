// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LessonPlayer } from "./LessonPlayer";
import type { Lesson } from "./types";

const lesson: Lesson = {
  slug: "engine-test",
  title: "Engine test",
  hook: "Predict the next fair flip.",
  minutes: 1,
  seed: 45,
  misconceptions: [],
  steps: [
    {
      kind: "widget",
      id: "guess",
      phase: "commit",
      prompt: "Predict",
      widget: {
        type: "choice",
        config: {
          label: "Which outcome is more likely?",
          requireConfidence: true,
          options: [
            { id: "either", label: "Either outcome", correct: true },
            {
              id: "heads",
              label: "Heads",
              correct: false,
              feedback: "The coin is fair.",
            },
          ],
        },
      },
    },
    {
      kind: "widget",
      id: "reveal",
      phase: "reconcile",
      prompt: "Compare",
      widget: {
        type: "reveal-compare",
        config: {
          mode: "choice",
          actual: "either",
          predictionFrom: "guess",
          options: [
            { id: "either", label: "Either outcome" },
            { id: "heads", label: "Heads" },
          ],
          feedback: [],
        },
      },
    },
    {
      kind: "prose",
      id: "explanation",
      phase: "explain",
      body: "Every flip is independent.",
    },
  ],
  recap: [
    "Make a prediction.",
    "Compare it with the answer.",
    "Explain the difference.",
  ],
};
const key = "pl:v1:engine-test";
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name });

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("gates the steps, locks the prediction, and resumes the lesson after reload", () => {
  const mounted = render(<LessonPlayer lesson={lesson} />);
  expect(screen.queryByRole("heading", { name: "Compare" })).toBeNull();
  fireEvent.click(screen.getByRole("radio", { name: "Heads" }));
  expect(button("Lock in my answer").disabled).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: "Leaning (70%)" }));
  fireEvent.click(button("Lock in my answer"));

  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.queryByText("The coin is fair.")).toBeNull();
  expect(screen.getByText("Your answer: Heads")).toBeDefined();
  expect(screen.getByText("Either outcome")).toBeDefined();
  expect(document.activeElement?.textContent).toContain("Compare");
  expect(window.scrollTo).toHaveBeenCalledWith(
    expect.objectContaining({ behavior: "smooth" }),
  );
  expect(screen.queryByText("Every flip is independent.")).toBeNull();
  expect(localStorage.getItem(key)).toContain('"heads"');
  mounted.unmount();

  render(<LessonPlayer lesson={lesson} />);
  expect(screen.getByText("Either outcome")).toBeDefined();
  expect(document.activeElement?.textContent).toContain("Compare");
  expect(window.scrollTo).toHaveBeenLastCalledWith(
    expect.objectContaining({ behavior: "instant" }),
  );
  fireEvent.click(button("Continue"));
  expect(screen.getByText("Every flip is independent.")).toBeDefined();
  fireEvent.click(button("Continue"));
  expect(screen.getByRole("heading", { name: "Recap" })).toBeDefined();
  fireEvent.click(button("Start over"));
  expect(localStorage.getItem(key)).toBeNull();
  expect(screen.queryByRole("heading", { name: "Compare" })).toBeNull();
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { name: "Engine test" }),
  );
});

test("restores an in-progress answer before submission", () => {
  const mounted = render(<LessonPlayer lesson={lesson} />);
  fireEvent.click(screen.getByRole("radio", { name: "Heads" }));
  mounted.unmount();
  render(<LessonPlayer lesson={lesson} />);
  expect(
    screen.getByRole<HTMLInputElement>("radio", { name: "Heads" }).checked,
  ).toBe(true);
  expect(button("Lock in my answer").disabled).toBe(true);
});

test("continues when storage is unavailable and starts clean with invalid data", () => {
  localStorage.setItem(key, "invalid");
  const mounted = render(<LessonPlayer lesson={lesson} />);
  expect(screen.queryByRole("heading", { name: "Compare" })).toBeNull();
  mounted.unmount();
  for (const method of ["getItem", "setItem", "removeItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("Blocked");
    });
  }
  render(<LessonPlayer lesson={lesson} />);
  fireEvent.click(screen.getByRole("radio", { name: "Heads" }));
  fireEvent.click(screen.getByRole("radio", { name: "Certain (99%)" }));
  fireEvent.click(button("Lock in my answer"));
  expect(screen.getByRole("heading", { name: "Compare" })).toBeDefined();
});
