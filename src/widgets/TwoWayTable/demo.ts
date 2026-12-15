import type { TwoWayTableConfig } from "./schema";

export const twoWayTableDemo: TwoWayTableConfig = {
  caption: "One hundred plants in a greenhouse",
  rows: ["In shade", "In sun"],
  cols: ["Flowered", "No flowers"],
  totalLabel: "All plants",
  counts: [
    [12, 28],
    [36, 24],
  ],
  questions: [
    {
      prompt: "What share of plants in shade flowered?",
      group: "row-0",
      cell: [0, 0],
    },
    {
      prompt: "What share of flowering plants were in shade?",
      group: "column-0",
      cell: [0, 0],
    },
  ],
};
