import type { SampleExplorerConfig } from "./schema";

export const sampleExplorerDemo: SampleExplorerConfig = {
  groups: [
    { label: "Small hospital", n: 10, days: 365, p: 0.5 },
    { label: "Large hospital", n: 100, days: 365, p: 0.5 },
  ],
  shareLabel: "Share of babies who are boys",
  threshold: 0.6,
};
