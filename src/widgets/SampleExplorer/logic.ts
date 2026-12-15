import { deriveSeed } from "../../lib/prob/rng";
import {
  simulateDailyShares,
  summarizeDailyShares,
} from "../../lib/prob/samples";
import type { Exploration, SampleExplorerConfig } from "./schema";

const bands = 20;
const units = 400;
const inset = 6;
const dotSpacing = 4;

interface Point {
  x: number;
  row: number;
  above: boolean;
}

export const plotWidth = units + 2 * inset;
export const plotHeight = 144;
export const plotX = (share: number) => inset + share * units;

export function moveSampleSize(
  state: Exploration,
  size: number,
  start: number,
): Exploration {
  return { ...state, size, checked: state.checked || size > start };
}

/** Arranges one dot per day inside five-point bands, splitting a band at the cutoff. */
export function plotDays(shares: readonly number[], threshold: number) {
  const ends = Array.from(
    new Set([
      ...Array.from({ length: bands }, (_, i) => (i + 0.5) / bands),
      1,
      threshold,
    ]),
  ).sort((left, right) => left - right);
  const used = ends.map(() => 0);
  let rows = 1;
  const points: Point[] = shares.map((share) => {
    const band = ends.findIndex((end) => share <= end);
    const start = plotX(ends[band - 1] ?? 0);
    const width = plotX(ends[band]) - start;
    const columns = Math.max(1, Math.round(width / dotSpacing));
    const slot = used[band]++;
    const row = Math.floor(slot / columns);
    rows = Math.max(rows, row + 1);
    return {
      x: start + ((slot % columns) + 0.5) * (width / columns),
      row,
      above: share > threshold,
    };
  });
  const buckets = ends
    .map((end, index) => ({
      start: ends[index - 1] ?? 0,
      end,
      includesStart: index === 0,
      count: used[index],
    }))
    .filter(({ count }) => count > 0);
  return { points, rows, buckets };
}

export function groupShares(
  group: SampleExplorerConfig["groups"][number],
  seed: number,
  index: number,
) {
  return simulateDailyShares(
    group.n,
    group.days,
    group.p,
    deriveSeed(seed, String(index)),
  );
}

export function summarizeGroup(shares: readonly number[], threshold: number) {
  return {
    ...plotDays(shares, threshold),
    ...summarizeDailyShares(shares, threshold),
  };
}
