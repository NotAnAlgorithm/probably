// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ConfidencePicker } from "./ConfidencePicker";
import { PhaseProgress } from "./PhaseProgress";
import { Slider } from "./Slider";

afterEach(cleanup);

test("slider arrows move one step, Shift moves ten, and bounds are respected", () => {
  const onChange = vi.fn();
  render(
    <Slider
      label="Chance"
      min={0}
      max={100}
      step={1}
      unit="%"
      value={95}
      onChange={onChange}
    />,
  );
  const slider = screen.getByRole("slider", { name: "Chance" });
  expect(slider.getAttribute("aria-valuetext")).toBe("95%");
  fireEvent.keyDown(slider, { key: "ArrowLeft" });
  fireEvent.keyDown(slider, { key: "ArrowDown", shiftKey: true });
  fireEvent.keyDown(slider, { key: "ArrowRight", shiftKey: true });
  expect(onChange.mock.calls).toEqual([[94], [85], [100]]);
});

test("confidence is selected through labeled radio inputs", () => {
  const onChange = vi.fn();
  render(<ConfidencePicker value={0.5} onChange={onChange} />);
  expect(
    screen.getByRole<HTMLInputElement>("radio", { name: "Guessing (50%)" })
      .checked,
  ).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: "Fairly sure (90%)" }));
  expect(onChange).toHaveBeenCalledWith(0.9);
});

test("phase progress identifies the current phase", () => {
  render(
    <PhaseProgress phases={["commit", "reconcile"]} current="reconcile" />,
  );
  expect(screen.getByText("Reconcile").getAttribute("aria-current")).toBe(
    "step",
  );
});
