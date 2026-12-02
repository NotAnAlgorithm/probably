/** Checks that a count can be represented exactly as a nonnegative integer. */
export function assertCount(count: number, label: string): void {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError(`${label} must be a nonnegative safe integer.`);
  }
}
