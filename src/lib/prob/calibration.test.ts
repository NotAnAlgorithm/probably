import { expect, test } from "vitest";
import { bucketByConfidence } from "./calibration";

test("counts scored answers and reports accuracy at each confidence level", () => {
  const buckets = bucketByConfidence([
    { confidence: 0.99, correct: true },
    { confidence: 0.5, correct: false },
    { confidence: 0.7, correct: true },
    { confidence: 0.9, correct: false },
    { confidence: 0.7, correct: false },
    { confidence: 0.7, correct: true },
  ]);

  expect(buckets).toEqual([
    { confidence: 0.33, total: 0, correct: 0, accuracy: null },
    { confidence: 0.5, total: 1, correct: 0, accuracy: 0 },
    { confidence: 0.7, total: 3, correct: 2, accuracy: 2 / 3 },
    { confidence: 0.9, total: 1, correct: 0, accuracy: 0 },
    { confidence: 0.99, total: 1, correct: 1, accuracy: 1 },
  ]);
});

test("keeps empty levels and skips results missing confidence or correctness", () => {
  const emptyBuckets = [
    { confidence: 0.33, total: 0, correct: 0, accuracy: null },
    { confidence: 0.5, total: 0, correct: 0, accuracy: null },
    { confidence: 0.7, total: 0, correct: 0, accuracy: null },
    { confidence: 0.9, total: 0, correct: 0, accuracy: null },
    { confidence: 0.99, total: 0, correct: 0, accuracy: null },
  ];

  expect(bucketByConfidence([])).toEqual(emptyBuckets);
  expect(
    bucketByConfidence([{ confidence: 0.5 }, { correct: false }, {}]),
  ).toEqual(emptyBuckets);
});
