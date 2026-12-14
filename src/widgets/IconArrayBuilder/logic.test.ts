import { expect, test } from "vitest";
import { cellsAlongStroke, crowdFromAttributes } from "../../ui/crowdLayout";
import { iconArrayBuilderDemo as demo } from "./demo";
import {
  applyStroke,
  attributesFor,
  eligiblePeople,
  emptyDraft,
  setCount,
} from "./logic";
import { builderSchema } from "./schema";

test("counts marks from a stroke once and keeps any typed marks separate", () => {
  const eligible = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
  const typed = setCount(emptyDraft, 2, eligible);
  const marked = applyStroke(typed, [1, 2, 3, 3, 4, 5, 6], false);
  expect(marked.selected).toEqual([0, 1, 2, 3, 4, 5, 6]);
  expect(marked.painted).toEqual([2, 3, 4, 5, 6]);
  expect(applyStroke(marked, [3, 0], true)).toMatchObject({
    selected: [1, 2, 4, 5, 6],
    painted: [2, 4, 5, 6],
  });
  expect(setCount(marked, 8, eligible).selected).toEqual([
    0, 1, 2, 3, 4, 5, 6, 7,
  ]);
  expect(setCount(marked, 9, eligible)).toBe(marked);
});

test("assigns the two positive counts to different groups of the same crowd", () => {
  const has = Array.from({ length: 10 }, (_, i) => i);
  const positiveWithCondition = has.slice(0, 9);
  const people = crowdFromAttributes(
    demo.n,
    attributesFor(demo, [has, positiveWithCondition]),
  );
  const eligible = eligiblePeople(people, demo.stages[2].within);
  expect(eligible.size).toBe(990);
  expect(eligible.has(9)).toBe(false);
  expect(eligible.has(10)).toBe(true);
  const otherPositives = setCount(emptyDraft, 89, eligible).selected;
  const complete = attributesFor(demo, [
    has,
    positiveWithCondition,
    otherPositives,
  ]);
  expect(complete.positive).toHaveLength(98);
  expect(
    complete.has.filter((id) => complete.positive.includes(id)),
  ).toHaveLength(9);
});

test("fills cells along a drag and omits the starting cell", () => {
  expect(cellsAlongStroke(2, 6, 10)).toEqual([3, 4, 5, 6]);
  expect(cellsAlongStroke(25, 3, 10)).toEqual([14, 3]);
  expect(cellsAlongStroke(3, 3, 10)).toEqual([]);
});

test("rejects impossible counts, overlapping scopes, and fill thresholds at the target", () => {
  expect(builderSchema.safeParse(demo).success).toBe(true);
  const [first, second, third] = demo.stages;
  expect(
    builderSchema.safeParse({
      ...demo,
      stages: [first, { ...second, target: 11 }],
    }).success,
  ).toBe(false);
  expect(
    builderSchema.safeParse({
      ...demo,
      stages: [first, second, { ...third, within: second.within }],
    }).success,
  ).toBe(false);
  expect(
    builderSchema.safeParse({
      ...demo,
      stages: [first, { ...second, fillAfter: 9 }],
    }).success,
  ).toBe(false);
  expect(builderSchema.safeParse({ ...demo, stages: [second] }).success).toBe(
    false,
  );
});
