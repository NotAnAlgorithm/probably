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
import { lessonSchema } from "../../engine/schema";
import { positiveTestLesson } from "./positiveTest";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("reuses the learner’s exact crowd before regrouping and reveals the count only after grouping", () => {
  render(<LessonPlayer lesson={positiveTestLesson} />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "90" } });
  fireEvent.click(screen.getByRole("radio", { name: "Fairly sure (90%)" }));
  fireEvent.click(screen.getByRole("button", { name: "Lock in my guess" }));
  const build = screen.getByRole("region", {
    name: "Try it with 1,000 people",
  });
  expect(build.textContent).not.toContain("of 10 marked");
  fireEvent.click(within(build).getByText("Show a hint"));
  expect(within(build).getByText(/Start with everyone screened/)).toBeDefined();
  expect(within(build).queryByText(/Divide 1,000/)).toBeNull();
  for (const [count, action] of [
    ["10", "Next group"],
    ["9", "Next group"],
    ["89", "Continue"],
  ]) {
    fireEvent.change(within(build).getByRole("spinbutton"), {
      target: { value: count },
    });
    fireEvent.click(within(build).getByRole("button", { name: "Set count" }));
    fireEvent.click(within(build).getByRole("button", { name: action }));
  }

  const reveal = screen.getByRole("region", {
    name: "Start with the positive results",
  });
  expect(
    screen.getByRole("region", {
      name: "Start with the positive results",
      description:
        "1 in 100 have Luma. Positive results occur in 90% with Luma and 9% without.",
    }),
  ).toBe(reveal);
  expect(
    within(reveal).getByRole<HTMLButtonElement>("button", {
      name: "Group positive results",
    }).disabled,
  ).toBe(true);
  fireEvent.click(within(reveal).getByText("9 and 89"));
  const digit = '[data-person-id="0"]';
  const builtDot = build.querySelector(digit);
  const revealDot = reveal.querySelector(digit);
  expect(revealDot?.getAttribute("style")).toBe(
    builtDot?.getAttribute("style"),
  );
  expect(within(reveal).queryByText("9 out of 98")).toBeNull();

  fireEvent.click(
    within(reveal).getByRole("button", { name: "Group positive results" }),
  );
  expect(reveal.querySelector(digit)).toBe(revealDot);
  expect(within(reveal).getByText("9 out of 98")).toBeDefined();
  expect(
    within(reveal).getByText("How common is the condition?"),
  ).toBeDefined();
  expect(within(reveal).getByText("9.2%")).toBeDefined();
  expect(document.activeElement).toBe(within(reveal).getByRole("status"));
});

test("validates the builder reference and the approved transfer arrays", () => {
  expect(lessonSchema.safeParse(positiveTestLesson).success).toBe(true);
  const badReference = {
    ...positiveTestLesson,
    steps: positiveTestLesson.steps.map((step) =>
      step.kind === "widget" &&
      step.widget.type === "reveal-compare" &&
      step.widget.config.mode === "test-crowd"
        ? {
            ...step,
            widget: {
              ...step.widget,
              config: { ...step.widget.config, crowdFrom: "estimate" },
            },
          }
        : step,
    ),
  };
  expect(lessonSchema.safeParse(badReference).success).toBe(false);
  const transfers = positiveTestLesson.steps.flatMap((step) =>
    step.kind === "widget" &&
    step.widget.type === "choice" &&
    step.phase === "transfer"
      ? [step.widget.config.answerCrowd]
      : [],
  );
  expect(transfers).toMatchObject([
    { matches: 19, positives: 68 },
    { matches: 90, positives: 135 },
    { matches: 4, positives: 14 },
  ]);
});
