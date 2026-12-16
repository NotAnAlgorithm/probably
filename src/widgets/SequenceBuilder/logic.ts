import type { WidgetResult } from "../../engine/types";
import { longestRun, type Flip } from "../../lib/prob/coin";

export function addFlip(sequence: Flip[], flip: Flip, length: number): Flip[] {
  return sequence.length < length ? [...sequence, flip] : sequence;
}

export function undoFlip(sequence: Flip[]): Flip[] {
  return sequence.slice(0, -1);
}

export function finishSequence(
  sequence: Flip[],
  length: number,
): WidgetResult | undefined {
  if (sequence.length !== length) return;
  return { complete: true, value: longestRun(sequence) };
}
