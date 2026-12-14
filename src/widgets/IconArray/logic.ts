import type { CrowdPerson } from "../../ui/crowdLayout";
import type { IconArrayConfig } from "./schema";

export function peopleFor({ n, attributes }: IconArrayConfig): CrowdPerson[] {
  const has = new Set(attributes.has);
  const positive = new Set(attributes.positive);
  return Array.from({ length: n }, (_, id) => ({
    id,
    has: has.has(id),
    positive: positive.has(id),
  }));
}

export function countAttributes(people: readonly CrowdPerson[]) {
  let has = 0;
  let positive = 0;
  let both = 0;
  for (const person of people) {
    if (person.has) has += 1;
    if (person.positive) positive += 1;
    if (person.has && person.positive) both += 1;
  }
  return { has, positive, both };
}
