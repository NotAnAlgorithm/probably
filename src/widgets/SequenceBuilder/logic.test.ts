import { expect, test } from "vitest";
import { addFlip, finishSequence, undoFlip } from "./logic";

test("caps the sequence, supports undo and reports the longest completed run", () => {
  const sequence = addFlip(["H", "T"], "T", 3);
  expect(sequence).toEqual(["H", "T", "T"]);
  expect(addFlip(sequence, "H", 3)).toBe(sequence);
  expect(undoFlip(sequence)).toEqual(["H", "T"]);
  expect(finishSequence(["H", "T"], 3)).toBeUndefined();
  expect(finishSequence(sequence, 3)).toEqual({ complete: true, value: 2 });
});
