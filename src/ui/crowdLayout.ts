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
  const otherStart =
    groupSize > 0 && groupSize < people.length
      ? (Math.ceil(groupSize / columns) + 1) * columns
      : groupSize;
  const ordered = people
    .map((_, index) => index)
    .sort(
      (left, right) =>
        Number(people[right][groupBy]) - Number(people[left][groupBy]) ||
        Number(people[right].has) - Number(people[left].has),
    );
  const slots = new Array<number>(people.length);
  ordered.forEach((index, position) => {
    slots[index] =
      position < groupSize ? position : otherStart + position - groupSize;
  });

  return {
    columns,
    rows: Math.ceil((otherStart + people.length - groupSize) / columns),
    slots,
  };
}
