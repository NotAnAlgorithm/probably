import { expect, test } from "vitest";
import { layoutCrowd } from "../../ui/crowdLayout";
import { iconArrayDemo } from "./demo";
import { countAttributes, peopleFor } from "./logic";
import { iconArraySchema } from "./schema";

test("keeps both attributes for a person and the demo counts", () => {
  const people = peopleFor(iconArrayDemo);
  expect(people).toHaveLength(1000);
  expect(people[iconArrayDemo.attributes.has[0]]).toMatchObject({
    has: true,
    positive: true,
  });
  expect(countAttributes(people)).toEqual({ has: 10, positive: 98, both: 9 });
});

test("moves each person to a unique slot, with the chosen group first", () => {
  const people = peopleFor(iconArrayDemo);
  const grid = layoutCrowd(people);
  expect(grid.slots).toEqual(people.map(({ id }) => id));

  for (const attribute of ["positive", "has"] as const) {
    const grouped = layoutCrowd(people, attribute);
    const groupSlots = grouped.slots.filter(
      (_, index) => people[index][attribute],
    );
    const otherSlots = grouped.slots.filter(
      (_, index) => !people[index][attribute],
    );
    expect(new Set(grouped.slots).size).toBe(1000);
    expect(groupSlots.sort((a, b) => a - b)).toEqual(
      groupSlots.map((_, index) => index),
    );
    expect(Math.min(...otherSlots)).toBe(
      (Math.ceil(groupSlots.length / grouped.columns) + 1) * grouped.columns,
    );
  }
});

test("puts people with the condition first within each test-result group", () => {
  const people = peopleFor(iconArrayDemo);
  const { slots, columns } = layoutCrowd(people, "positive");
  const negativeStart = (Math.ceil(98 / columns) + 1) * columns;

  expect(
    people
      .filter((person) => person.has && person.positive)
      .map(({ id }) => slots[id]),
  ).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  expect(
    people
      .filter((person) => person.has && !person.positive)
      .map(({ id }) => slots[id]),
  ).toEqual([negativeStart]);
  expect(
    Math.min(
      ...people
        .filter((person) => !person.has && person.positive)
        .map(({ id }) => slots[id]),
    ),
  ).toBe(9);
});

test("keeps the grid for an empty or unsplit crowd", () => {
  expect(layoutCrowd([], "positive").rows).toBe(0);
  const people = [{ id: 0, has: true, positive: false }];
  expect(layoutCrowd(people, "positive")).toEqual(layoutCrowd(people));
  expect(layoutCrowd(people, "has")).toEqual(layoutCrowd(people));
});

test("rejects duplicate or out-of-range IDs within an attribute", () => {
  expect(iconArraySchema.safeParse(iconArrayDemo).success).toBe(true);
  expect(
    iconArraySchema.safeParse({
      ...iconArrayDemo,
      attributes: { has: [0, 0], positive: [] },
    }).success,
  ).toBe(false);
  expect(
    iconArraySchema.safeParse({
      ...iconArrayDemo,
      attributes: { has: [], positive: [1000] },
    }).success,
  ).toBe(false);
});
