/** Checks that a count can be represented exactly as a nonnegative integer. */
export function assertCount(count: number, label: string): void {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError(`${label} must be a nonnegative safe integer.`);
  }
}

/** Checks that a probability is a finite number between zero and one. */
export function assertProbability(probability: number, label: string): void {
  if (!(probability >= 0 && probability <= 1)) {
    throw new RangeError(`${label} must be between zero and one.`);
  }
}
