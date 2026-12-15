import { createElement, type ComponentType } from "react";
import type { z } from "zod";
import {
  CalibrationSummary,
  calibrationSummarySchema,
  calibrationSummaryValueSchema,
} from "../widgets/CalibrationSummary";
import {
  ChoiceQuestion,
  choiceSchema,
  choiceValueSchema,
} from "../widgets/ChoiceQuestion";
import {
  FrequencyTree,
  frequencyTreeSchema,
  frequencyValueSchema,
} from "../widgets/FrequencyTree";
import {
  IconArray,
  iconArraySchema,
  iconArrayValueSchema,
} from "../widgets/IconArray";
import {
  IconArrayBuilder,
  builderSchema,
  builderValueSchema,
} from "../widgets/IconArrayBuilder";
import {
  PredictSlider,
  predictSliderSchema,
  predictValueSchema,
} from "../widgets/PredictSlider";
import {
  PrevalenceExplorer,
  prevalenceExplorerSchema,
  prevalenceValueSchema,
} from "../widgets/PrevalenceExplorer";
import {
  QuickCheck,
  quickCheckSchema,
  quickCheckValueSchema,
} from "../widgets/QuickCheck";
import {
  RevealCompare,
  revealCompareSchema,
  revealValueSchema,
} from "../widgets/RevealCompare";
import {
  SampleExplorer,
  sampleExplorerSchema,
  sampleExplorerValueSchema,
} from "../widgets/SampleExplorer";
import {
  SequenceBuilder,
  sequenceBuilderSchema,
  sequenceBuilderValueSchema,
} from "../widgets/SequenceBuilder";
import {
  SimulationHistogram,
  simulationHistogramSchema,
  simulationHistogramValueSchema,
} from "../widgets/SimulationHistogram";
import {
  SpotTheFake,
  spotTheFakeSchema,
  spotTheFakeValueSchema,
} from "../widgets/SpotTheFake";
import {
  StatementSet,
  statementSetSchema,
  statementValueSchema,
} from "../widgets/StatementSet";
import {
  TwoWayTable,
  twoWayTableSchema,
  twoWayTableValueSchema,
} from "../widgets/TwoWayTable";
import type { JsonValue, WidgetProps } from "./widgetTypes";

export interface WidgetReference {
  stepId: string;
  type?: string;
}

type RendererProps = Omit<WidgetProps<unknown, JsonValue>, "config">;

export function defineWidget<Config, Value extends JsonValue>(
  schema: z.ZodType<Config>,
  valueSchema: z.ZodType<Value>,
  component: ComponentType<WidgetProps<Config, Value>>,
  references?: (config: Config) => readonly WidgetReference[],
) {
  return {
    schema,
    references(config: unknown) {
      return references?.(schema.parse(config)) ?? [];
    },
    render(config: unknown, props: RendererProps) {
      const value = valueSchema.safeParse(props.value);
      return createElement(component, {
        ...props,
        config: schema.parse(config),
        value: value.success ? value.data : undefined,
      });
    },
  };
}

export const widgetRegistry = {
  "calibration-summary": defineWidget(
    calibrationSummarySchema,
    calibrationSummaryValueSchema,
    CalibrationSummary,
    ({ resultsFrom }) => resultsFrom.map((stepId) => ({ stepId })),
  ),
  "quick-check": defineWidget(
    quickCheckSchema,
    quickCheckValueSchema,
    QuickCheck,
    (config) =>
      config.mode === "post"
        ? config.items.map(({ id, type }) => ({ stepId: id, type }))
        : [],
  ),
  "spot-the-fake": defineWidget(
    spotTheFakeSchema,
    spotTheFakeValueSchema,
    SpotTheFake,
  ),
  "simulation-histogram": defineWidget(
    simulationHistogramSchema,
    simulationHistogramValueSchema,
    SimulationHistogram,
    ({ markFrom }) =>
      markFrom ? [{ stepId: markFrom, type: "sequence-builder" }] : [],
  ),
  "sequence-builder": defineWidget(
    sequenceBuilderSchema,
    sequenceBuilderValueSchema,
    SequenceBuilder,
  ),
  "sample-explorer": defineWidget(
    sampleExplorerSchema,
    sampleExplorerValueSchema,
    SampleExplorer,
  ),
  "prevalence-explorer": defineWidget(
    prevalenceExplorerSchema,
    prevalenceValueSchema,
    PrevalenceExplorer,
  ),
  "frequency-tree": defineWidget(
    frequencyTreeSchema,
    frequencyValueSchema,
    FrequencyTree,
  ),
  "icon-array-builder": defineWidget(
    builderSchema,
    builderValueSchema,
    IconArrayBuilder,
  ),
  "icon-array": defineWidget(iconArraySchema, iconArrayValueSchema, IconArray),
  "reveal-compare": defineWidget(
    revealCompareSchema,
    revealValueSchema,
    RevealCompare,
    (config) => [
      {
        stepId: config.predictionFrom,
        type: config.mode === "choice" ? "choice" : "predict-slider",
      },
      ...(config.mode === "test-crowd"
        ? [{ stepId: config.crowdFrom, type: "icon-array-builder" }]
        : []),
    ],
  ),
  "statement-set": defineWidget(
    statementSetSchema,
    statementValueSchema,
    StatementSet,
  ),
  "two-way-table": defineWidget(
    twoWayTableSchema,
    twoWayTableValueSchema,
    TwoWayTable,
  ),
  choice: defineWidget(choiceSchema, choiceValueSchema, ChoiceQuestion),
  "predict-slider": defineWidget(
    predictSliderSchema,
    predictValueSchema,
    PredictSlider,
  ),
};

type Registry = typeof widgetRegistry;
export type WidgetConfig = {
  [Type in keyof Registry]: {
    type: Type;
    config: z.output<Registry[Type]["schema"]>;
  };
}[keyof Registry];
