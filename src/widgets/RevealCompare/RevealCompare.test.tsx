// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { misconceptions } from "../../content/misconceptions";
import { revealDemo, revealDemoResults } from "./demo";
import { RevealCompare } from "./RevealCompare";

afterEach(cleanup);

test("renders the demo as text and respects reduced motion", () => {
  const onComplete = vi.fn();
  const { container } = render(
    <RevealCompare
      config={revealDemo}
      context={{
        results: revealDemoResults,
        seed: 1,
        reducedMotion: true,
        misconceptions,
      }}
      locked={false}
      value={undefined}
      onChange={vi.fn()}
      onComplete={onComplete}
    />,
  );
  expect(screen.getByText("30%")).toBeDefined();
  expect(screen.getAllByText("50%")).toHaveLength(2);
  expect(screen.getByText("25%")).toBeDefined();
  expect(screen.getByText("75%")).toBeDefined();
  const markers = container.querySelectorAll("[style*='--position']");
  expect(markers).toHaveLength(2);
  expect(markers[0].parentElement).toBe(markers[1].parentElement);
  expect(screen.getByText("Your estimate was low")).toBeDefined();
  expect(
    screen.getByText("Confidence in your estimate: Leaning"),
  ).toBeDefined();
  expect(container.querySelector("[data-animate]")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onComplete).toHaveBeenCalledWith(
    expect.objectContaining({ complete: true }),
  );
});
