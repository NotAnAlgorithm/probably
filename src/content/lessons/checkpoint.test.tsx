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
import { quickCheckItems } from "../quickCheck";
import { checkpointItems, checkpointLesson } from "./checkpoint";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("has two items per lesson and exactly one parallel item per baseline question", () => {
  const slugs = new Set(checkpointItems.map(({ revisit }) => revisit.slug));
  expect(slugs.size).toBe(4);
  for (const slug of slugs) {
    expect(
      checkpointItems.filter(({ revisit }) => revisit.slug === slug),
    ).toHaveLength(2);
  }
  expect(checkpointItems.flatMap((item) => item.pair ?? []).sort()).toEqual(
    quickCheckItems.map(({ id }) => id).sort(),
  );
});

test("collects all answers with confidence before revealing feedback and restores review position", () => {
  const mounted = render(<LessonPlayer lesson={checkpointLesson} />);
  for (const [index, item] of checkpointItems.entries()) {
    const current = within(
      screen.getByRole("region", { name: `Question ${index + 1} of 8` }),
    );
    const submit = current.getByRole<HTMLButtonElement>("button", {
      name: "Lock in my answer",
    });
    fireEvent.click(
      current.getByRole("radio", { name: item.options[0].label }),
    );
    expect(submit.disabled).toBe(true);
    fireEvent.click(current.getByRole("radio", { name: "Fairly sure (90%)" }));
    expect(screen.queryByText(item.explanation)).toBeNull();
    fireEvent.click(submit);
  }

  expect(screen.getByRole("heading", { name: "Answer 1 of 8" })).toBeDefined();
  expect(screen.getByText(checkpointItems[0].explanation)).toBeDefined();
  expect(screen.queryByText(checkpointItems[1].explanation)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Next answer" }));
  mounted.unmount();
  render(<LessonPlayer lesson={checkpointLesson} />);
  expect(screen.getByRole("heading", { name: "Answer 2 of 8" })).toBeDefined();
  expect(screen.getByText(checkpointItems[1].explanation)).toBeDefined();
});
