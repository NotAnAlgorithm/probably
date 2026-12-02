import { createRng } from "./rng";
import { assertCount, assertProbability } from "./validation";

function validateDistribution(n: number, p: number): void {
  assertCount(n, "Trial count");
  assertProbability(p, "Success probability");
}

function validateSuccessCount(k: number): void {
  if (!Number.isSafeInteger(k)) {
    throw new RangeError("Success count must be a safe integer.");
  }
}

function mass(n: number, k: number, p: number): number {
  // Work in log space so the binomial coefficient and the powers stay finite.
  const smallerGroup = Math.min(k, n - k);
  let logCoefficient = 0;
  for (let index = 1; index <= smallerGroup; index += 1) {
    logCoefficient += Math.log((n - smallerGroup + index) / index);
  }
  return Math.exp(logCoefficient + k * Math.log(p) + (n - k) * Math.log1p(-p));
}

/** Computes the probability of exactly k successes in n Bernoulli trials. */
export function pmf(n: number, k: number, p: number): number {
  validateDistribution(n, p);
  validateSuccessCount(k);

  if (k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return mass(n, k, p);
}

/** Computes the probability of at least k successes in n Bernoulli trials. */
export function tailAtLeast(n: number, k: number, p: number): number {
  validateDistribution(n, p);
  validateSuccessCount(k);

  if (k <= 0) return 1;
  if (k > n || p === 0) return 0;
  if (p === 1) return 1;

  // Start on the side of the mode where masses decrease away from the cutoff.
  // This preserves small upper tails and avoids starting below numeric range.
  const mode = Math.floor((n + 1) * p);
  if (k > mode) {
    let term = mass(n, k, p);
    let upper = term;
    const odds = p / (1 - p);
    for (let count = k; count < n && term > 0; count += 1) {
      term *= ((n - count) / (count + 1)) * odds;
      upper += term;
    }
    return Math.min(1, upper);
  }

  let term = mass(n, k - 1, p);
  let lower = term;
  const inverseOdds = (1 - p) / p;
  for (let count = k - 1; count > 0 && term > 0; count -= 1) {
    term *= (count / (n - count + 1)) * inverseOdds;
    lower += term;
  }
  return Math.max(0, 1 - lower);
}

function createSampler(n: number, p: number, seed: number): () => number {
  validateDistribution(n, p);
  const random = createRng(seed);

  return () => {
    let successes = 0;
    for (let trial = 0; trial < n; trial += 1) {
      if (random() < p) successes += 1;
    }
    return successes;
  };
}

/** Draws one seeded binomial count. */
export function sample(n: number, p: number, seed: number): number {
  return createSampler(n, p, seed)();
}

/** Draws a series of binomial counts from a single local seed stream. */
export function sampleMany(
  n: number,
  draws: number,
  p: number,
  seed: number,
): number[] {
  assertCount(draws, "Draw count");
  return Array.from({ length: draws }, createSampler(n, p, seed));
}
