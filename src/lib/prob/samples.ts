import { sampleMany } from "./binomial";

/** Simulates the share of successes in n Bernoulli trials per day. */
export function simulateDailyShares(
  n: number,
  days: number,
  p: number,
  seed: number,
): number[] {
  if (n === 0) throw new RangeError("Daily sample size must be positive.");
  return sampleMany(n, days, p, seed).map((count) => count / n);
}

/** Describes the observed spread and counts days strictly above a cutoff. */
export function summarizeDailyShares(
  shares: readonly number[],
  threshold: number,
) {
  let above = 0;
  let smallest = Infinity;
  let largest = -Infinity;
  for (const share of shares) {
    if (share > threshold) above += 1;
    smallest = Math.min(smallest, share);
    largest = Math.max(largest, share);
  }
  return {
    above,
    range: shares.length ? { min: smallest, max: largest } : null,
  };
}
