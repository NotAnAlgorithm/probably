// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { iconArrayDemo, iconArrayRegroupDemo } from "./demo";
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

test("regroups the same people and announces the new denominator", () => {
  const props = {
    config: iconArrayRegroupDemo,
    context,
    locked: false,
    onChange: vi.fn(),
    onComplete: vi.fn(),
  };
  const { container, rerender } = render(
    <IconArray {...props} value={undefined} />,
  );
  const dot = container.querySelector('[data-person-id="31"]');
  const before = dot?.getAttribute("style");
  const viewBox = container
    .querySelector("svg[viewBox]:not(ul svg)")
    ?.getAttribute("viewBox");
  expect(screen.getByRole("status").textContent).toMatch(
    /With flu \(20\).*16 out of 20/,
  );

  fireEvent.click(screen.getByRole("button", { name: "Group by fever" }));
  expect(props.onChange).toHaveBeenCalledWith(true);
  rerender(<IconArray {...props} value />);
  expect(container.querySelector('[data-person-id="31"]')).toBe(dot);
  expect(dot?.getAttribute("style")).not.toBe(before);
  expect(
    container
      .querySelector("svg[viewBox]:not(ul svg)")
      ?.getAttribute("viewBox"),
  ).toBe(viewBox);
  expect(screen.getByRole("status").textContent).toMatch(
    /With fever \(28\).*16 out of 28/,
  );
  expect(document.activeElement).toBe(screen.getByRole("status"));
  expect(props.onComplete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(props.onComplete).toHaveBeenCalledWith({
    complete: true,
    value: true,
  });
});
