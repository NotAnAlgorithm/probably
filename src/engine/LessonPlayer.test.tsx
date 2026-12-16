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
test("fresh lessons start at the heading even from a scrolled course list", () => {
  render(<LessonPlayer lesson={lesson} />);
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { level: 1 }),
  );
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
});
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

test("keeps scored feedback visible until Next, including after reload", () => {
  const [guess] = lesson.steps;
  if (guess.kind !== "widget" || guess.widget.type !== "choice")
    throw new Error("Expected a choice question");

  const first = {
    ...guess,
    id: "first",
    phase: "transfer",
    prompt: "Question 1 of 2",
    widget: {
      ...guess.widget,
      config: { ...guess.widget.config, requireConfidence: false },
    },
  } as const;
  const transferLesson = {
    ...lesson,
    steps: [first, { ...first, id: "second", prompt: "Question 2 of 2" }],
  };
  const mounted = render(<LessonPlayer lesson={transferLesson} />);
  fireEvent.click(screen.getByRole("radio", { name: "Heads" }));
  fireEvent.click(button("Check my answer"));
  expect(screen.getByText("Incorrect")).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Question 2 of 2" })).toBeNull();
  mounted.unmount();

  render(<LessonPlayer lesson={transferLesson} />);
  expect(screen.getByText("The coin is fair.")).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Question 2 of 2" })).toBeNull();
  fireEvent.click(button("Next question"));
  expect(document.activeElement).toBe(
    screen.getByRole("region", { name: "Question 2 of 2" }),
  );
  expect(screen.getByText("Incorrect")).toBeDefined();

  fireEvent.click(screen.getByRole("radio", { name: "Either outcome" }));
  fireEvent.click(button("Check my answer"));
  expect(screen.getByText("Correct")).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Recap" })).toBeNull();
  fireEvent.click(button("Read the recap"));
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { name: "Recap" }),
  );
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
