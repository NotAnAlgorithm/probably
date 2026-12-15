import type { WidgetResult } from "../../engine/types";
import { bucketByConfidence } from "../../lib/prob/calibration";

export function summarizeCalibration(
  references: readonly string[],
  results: Readonly<Partial<Record<string, Readonly<WidgetResult>>>>,
) {
  return bucketByConfidence(
    references.flatMap((id) => {
      const result = results[id];
      return result?.complete ? [result] : [];
    }),
  );
}
