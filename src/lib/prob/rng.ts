/** Creates a Mulberry32 stream of values in [0, 1) from a 32-bit seed. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 0x100000000;
  };
}

/** Mixes a base seed and a step key into a reproducible unsigned 32-bit seed. */
export function deriveSeed(base: number, key: string): number {
  // Mix the UTF-16 code units using the FNV-1a update rule.
  let hash = 0x811c9dc5 ^ base;
  for (let index = 0; index < key.length; index += 1) {
    hash = Math.imul(hash ^ key.charCodeAt(index), 0x01000193);
  }
  return hash >>> 0;
}

/** Returns a seeded Fisher–Yates permutation without mutating the input. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const shuffled = [...items];
  const random = createRng(seed);
  for (let last = shuffled.length - 1; last > 0; last -= 1) {
    const index = Math.floor(random() * (last + 1));
    [shuffled[last], shuffled[index]] = [shuffled[index], shuffled[last]];
  }
  return shuffled;
}
