// @vitest-environment jsdom
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test, vi, afterEach } from "vitest";
import { PositiveTestPreview } from "./PositiveTestPreview";
import { readProgress, writeProgress } from "../engine/storage";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  writeProgress("positive-test", {});
});
test.each([false, true])(
  "hands off one estimate with blocked storage %s",
  (blocked) => {
    if (blocked)
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw Error();
      });
    render(
      <MemoryRouter>
        <PositiveTestPreview />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText("Use 0% as my estimate"));
    fireEvent.click(screen.getByText(/Leaning/));
    fireEvent.click(screen.getByText("Lock in my guess"));
    expect(readProgress("positive-test").estimate.result).toMatchObject({
      value: 0,
      confidence: 0.7,
      complete: true,
    });
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.queryByText(/9 out of 98/)).toBeNull();
  },
);
