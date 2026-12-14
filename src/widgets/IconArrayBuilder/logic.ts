import type { CrowdAttributes, CrowdPerson } from "../../ui/crowdLayout";
import type { BuilderConfig, BuilderValue } from "./schema";

export const emptyDraft: BuilderValue = {
  completed: [],
  selected: [],
  painted: [],
};

export function attributesFor(
  config: BuilderConfig,
  marks: readonly number[][],
): CrowdAttributes {
  const attributes: CrowdAttributes = { has: [], positive: [] };
  marks.forEach((ids, index) => {
    attributes[config.stages[index].attribute].push(...ids);
  });
  return attributes;
}

export function eligiblePeople(
  people: readonly CrowdPerson[],
  within?: BuilderConfig["stages"][number]["within"],
) {
  return new Set(
    people
      .filter((person) => !within || person[within.attribute] === within.value)
      .map(({ id }) => id),
  );
}

export function applyStroke(
  draft: BuilderValue,
  ids: readonly number[],
  erase: boolean,
): BuilderValue {
  const selected = new Set(draft.selected);
  const painted = new Set(draft.painted);
  for (const id of ids) {
    if (erase) {
      selected.delete(id);
      painted.delete(id);
    } else if (!selected.has(id)) {
      selected.add(id);
      painted.add(id);
    }
  }
  return {
    ...draft,
    selected: [...selected],
    painted: [...painted],
    typedCount: undefined,
  };
}

export function setCount(
  draft: BuilderValue,
  count: number,
  eligible: ReadonlySet<number>,
): BuilderValue {
  if (!Number.isInteger(count) || count < 0 || count > eligible.size)
    return draft;
  const selected = new Set(draft.selected.slice(0, count));
  for (const id of eligible) {
    if (selected.size >= count) break;
    selected.add(id);
  }
  return {
    ...draft,
    selected: [...selected],
    painted: draft.painted.filter((id) => selected.has(id)),
    typedCount: undefined,
  };
}
