export const confidenceLevels = [0.33, 0.5, 0.7, 0.9, 0.99] as const;

export type Confidence = (typeof confidenceLevels)[number];

interface CalibrationResult {
  confidence?: Confidence;
  correct?: boolean;
}

interface ConfidenceBucket {
  confidence: Confidence;
  total: number;
  correct: number;
  accuracy: number | null;
}

/** Summarizes scored answers by confidence level. Empty buckets have no accuracy. */
export function bucketByConfidence(
  results: readonly CalibrationResult[],
): ConfidenceBucket[] {
  return confidenceLevels.map((confidence) => {
    let total = 0;
    let correct = 0;

    for (const result of results) {
      if (result.confidence !== confidence || result.correct === undefined) {
        continue;
      }
      total += 1;
      if (result.correct) correct += 1;
    }

    return {
      confidence,
      total,
      correct,
      accuracy: total === 0 ? null : correct / total,
    };
  });
}
