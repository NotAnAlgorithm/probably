import { naturalFrequencies } from "../../lib/prob/bayes";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import {
  prevalenceStep,
  type Exploration,
  type PrevalenceConfig,
} from "./schema";

const population = 1000;
const baseline = 100;
const scaleIntervals = 100 / prevalenceStep;

function scalePosition(denominator: number) {
  return Math.round(
    (Math.log(1000 / denominator) / Math.log(500)) * scaleIntervals,
  );
}

/** Keeps equal prevalence ratios the same distance apart on the slider. */
export function prevalenceScale(predictAt: number) {
  const stops = Array.from(
    { length: scaleIntervals + 1 },
    (_, index) => 1000 * (2 / 1000) ** (index / scaleIntervals),
  );
  stops[scalePosition(20)] = 20;
  stops[scalePosition(baseline)] = baseline;
  if (predictAt > 2 && predictAt < 1000) {
    const position = Math.max(
      1,
      Math.min(scaleIntervals - 1, scalePosition(predictAt)),
    );
    stops[position] = predictAt;
  }
  return stops;
}

export function denominatorAt(scale: readonly number[], position: number) {
  return scale[position / prevalenceStep];
}

export function startExploring(
  estimate: number,
  predictAt: number,
): Exploration {
  const position = scalePosition(baseline) * prevalenceStep;
  return {
    phase: "explore",
    estimate,
    position,
    checkedPrediction:
      denominatorAt(prevalenceScale(predictAt), position) === predictAt,
  };
}

export function exploreAt(
  value: Exploration,
  position: number,
  scale: readonly number[],
  predictAt: number,
): Exploration {
  return {
    ...value,
    position,
    checkedPrediction:
      value.checkedPrediction || denominatorAt(scale, position) === predictAt,
  };
}

export function frequenciesAt(config: PrevalenceConfig, denominator: number) {
  return naturalFrequencies({
    population,
    prevalence: 1 / denominator,
    sensitivity: config.sensitivity,
    falsePositiveRate: config.falsePositiveRate,
  });
}

/** Reuses the same IDs across the slider range; only the marks change. */
export function crowdFor(totals: ReturnType<typeof frequenciesAt>) {
  const has = Array.from({ length: totals.withCondition }, (_, id) => id);
  const trueIds = has.slice(0, totals.truePositives);
  const falseIds = Array.from(
    { length: totals.falsePositives },
    (_, offset) => population - 1 - offset,
  );
  return crowdFromAttributes(population, {
    has,
    positive: [...trueIds, ...falseIds],
  });
}
