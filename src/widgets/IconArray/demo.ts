import type { IconArrayConfig } from "./schema";

const has = Array.from({ length: 10 }, (_, index) => 42 + index * 91);
const positiveOnly = Array.from(
  { length: 89 },
  (_, index) => 7 + index * 11,
).map((id) => (has.includes(id) ? id + 1 : id));

export const iconArrayDemo: IconArrayConfig = {
  n: 1000,
  attributes: { has, positive: [...has.slice(0, 9), ...positiveOnly] },
  labels: { has: "With the condition", positive: "Tested positive" },
  groupBy: "positive",
};
