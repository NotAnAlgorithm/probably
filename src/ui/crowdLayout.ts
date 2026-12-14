export type CrowdAttribute = "has" | "positive";

export interface CrowdPerson {
  id: number;
  has: boolean;
  positive: boolean;
}

/** Assigns slots in a grid while keeping person IDs in their original order. */
export function layoutCrowd(
  people: readonly CrowdPerson[],
  groupBy?: CrowdAttribute,
) {
  const columns = Math.max(
    1,
    Math.min(40, Math.ceil(Math.sqrt(people.length * 1.6))),
  );
  if (!groupBy) {
    return {
      columns,
      rows: Math.ceil(people.length / columns),
      slots: people.map((_, index) => index),
    };
  }

  const groupSize = people.filter((person) => person[groupBy]).length;
  if (groupSize === 0 || groupSize === people.length)
    return layoutCrowd(people);

  const otherStart = (Math.ceil(groupSize / columns) + 1) * columns;
  let inGroup = 0;
  let outsideGroup = otherStart;
  const slots = people.map((person) =>
    person[groupBy] ? inGroup++ : outsideGroup++,
  );

  return { columns, rows: Math.ceil(outsideGroup / columns), slots };
}
