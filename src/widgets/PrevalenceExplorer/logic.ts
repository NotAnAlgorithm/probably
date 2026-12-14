import { naturalFrequencies } from "../../lib/prob/bayes";
import { crowdFromAttributes } from "../../ui/crowdLayout";
import {
  prevalenceSteps,
  type Exploration,
  type PrevalenceConfig,
} from "./schema";

const population = 1000;
const baseline = 100;

function scalePosition(denominator: number) {
  return Math.round(
    (Math.log(1000 / denominator) / Math.log(500)) * prevalenceSteps,
  );
}

/** Keeps equal prevalence ratios the same distance apart on the slider. */
export function prevalenceScale(predictAt: number) {
  const stops = Array.from({ length: prevalenceSteps + 1 }, (_, index) =>
    Math.round(1000 * (2 / 1000) ** (index / prevalenceSteps)),
  );
  stops[scalePosition(baseline)] = baseline;
  if (predictAt > 2 && predictAt < 1000) {
    const position = Math.max(
      1,
      Math.min(prevalenceSteps - 1, scalePosition(predictAt)),
    );
    stops[position] = predictAt;
  }
  return stops;
}

export function startExploring(
  estimate: number,
  predictAt: number,
): Exploration {
  const position = scalePosition(baseline);
  return {
    phase: "explore",
    estimate,
    position,
    checkedPrediction: prevalenceScale(predictAt)[position] === predictAt,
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
    checkedPrediction: value.checkedPrediction || scale[position] === predictAt,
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
