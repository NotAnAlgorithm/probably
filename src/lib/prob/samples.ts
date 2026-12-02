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
