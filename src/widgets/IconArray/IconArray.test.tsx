// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { iconArrayDemo } from "./demo";
import { IconArray } from "./IconArray";

afterEach(cleanup);

const context = { seed: 42, results: {}, misconceptions, reducedMotion: true };

test("renders the demo, announces regrouping, and preserves the same dots", () => {
  const props = {
    config: iconArrayDemo,
    context,
    locked: false,
    onChange: vi.fn(),
    onComplete: vi.fn(),
  };
  const { container, rerender } = render(
    <IconArray {...props} value={undefined} />,
  );
  expect(screen.getByRole("status").textContent).toMatch(
    /Total: 1,000.*10.*98.*Both: 9/,
  );
  const dot = container.querySelector('[data-person-id="42"]');
  const before = dot?.getAttribute("style");
  const viewBox = container.querySelector("svg")?.getAttribute("viewBox");

  fireEvent.click(screen.getByRole("button", { name: "Group the dots" }));
  expect(props.onChange).toHaveBeenCalledWith(true);
  rerender(<IconArray {...props} value />);
  expect(container.querySelector('[data-person-id="42"]')).toBe(dot);
  expect(dot?.getAttribute("style")).not.toBe(before);
  expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe(viewBox);
  expect(container.querySelector("[data-animate]")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain(
    "Top group: Tested positive.",
  );
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(props.onComplete).toHaveBeenCalledWith({
    complete: true,
    value: true,
  });
});
