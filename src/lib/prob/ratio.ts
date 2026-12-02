/** Retains the displayed counts alongside the proportion they represent. */
export interface CountRatio {
  numerator: number;
  denominator: number;
  proportion: number | null;
}

/** Computes a proportion from counts. An empty denominator has no proportion. */
export function ratioFromCounts(
  numerator: number,
  denominator: number,
): CountRatio {
  return {
    numerator,
    denominator,
    proportion: denominator === 0 ? null : numerator / denominator,
  };
}
