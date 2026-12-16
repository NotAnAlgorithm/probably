import type { WidgetResult } from "../../engine/types";
import type { SimulationHistogramConfig } from "./schema";

export const simulationHistogramDemo = {
  simulation: "longest-run",
  runs: 1000,
  params: { length: 30 },
  threshold: 4,
  markFrom: "sequence",
} satisfies SimulationHistogramConfig;

export const simulationHistogramDemoResults = {
  sequence: { complete: true, value: 3 },
} satisfies Record<string, WidgetResult>;
