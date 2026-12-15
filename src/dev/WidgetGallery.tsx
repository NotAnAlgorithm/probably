import { useState } from "react";
import { misconceptions } from "../content/misconceptions";
import type { JsonValue, WidgetConfig, WidgetResult } from "../engine/types";
import { useReducedMotion } from "../engine/useReducedMotion";
import { widgetRegistry } from "../engine/widgetRegistry";
import { Button } from "../ui/Button";
import { StepFrame } from "../ui/StepFrame";
import {
  calibrationSummaryDemo,
  calibrationSummaryDemoResults,
} from "../widgets/CalibrationSummary/demo";
import { choiceDemo } from "../widgets/ChoiceQuestion/demo";
import { frequencyTreeDemo } from "../widgets/FrequencyTree/demo";
import { iconArrayDemo, iconArrayRegroupDemo } from "../widgets/IconArray/demo";
import { iconArrayBuilderDemo } from "../widgets/IconArrayBuilder/demo";
import { predictSliderDemo } from "../widgets/PredictSlider/demo";
import { prevalenceExplorerDemo } from "../widgets/PrevalenceExplorer/demo";
import { quickCheckDemo } from "../widgets/QuickCheck/demo";
import { revealDemo, revealDemoResults } from "../widgets/RevealCompare/demo";
import { sampleExplorerDemo } from "../widgets/SampleExplorer/demo";
import { sequenceBuilderDemo } from "../widgets/SequenceBuilder/demo";
import {
  simulationHistogramDemo,
  simulationHistogramDemoResults,
} from "../widgets/SimulationHistogram/demo";
import { spotTheFakeDemo } from "../widgets/SpotTheFake/demo";
import { statementDemo } from "../widgets/StatementSet/demo";
import { twoWayTableDemo } from "../widgets/TwoWayTable/demo";

type Demo = WidgetConfig & {
  name: string;
  results?: Record<string, WidgetResult>;
};
const demos: readonly Demo[] = [
  {
    type: "calibration-summary",
    name: "Calibration summary",
    config: calibrationSummaryDemo,
    results: calibrationSummaryDemoResults,
  },
  { type: "quick-check", name: "Quick check", config: quickCheckDemo },
  { type: "spot-the-fake", name: "Spot the fake", config: spotTheFakeDemo },
  {
    type: "simulation-histogram",
    name: "Simulation histogram",
    config: simulationHistogramDemo,
    results: simulationHistogramDemoResults,
  },
  {
    type: "sequence-builder",
    name: "Sequence builder",
    config: sequenceBuilderDemo,
  },
  {
    type: "sample-explorer",
    name: "Sample explorer",
    config: sampleExplorerDemo,
  },
  { type: "choice", name: "Choice question", config: choiceDemo },
  {
    type: "predict-slider",
    name: "Prediction slider",
    config: predictSliderDemo,
  },
  {
    type: "reveal-compare",
    name: "Reveal comparison",
    config: revealDemo,
    results: revealDemoResults,
  },
  { type: "statement-set", name: "Statement set", config: statementDemo },
  { type: "two-way-table", name: "Two-way table", config: twoWayTableDemo },
  { type: "icon-array", name: "Icon array", config: iconArrayDemo },
  {
    type: "icon-array",
    name: "Icon array with two groupings",
    config: iconArrayRegroupDemo,
  },
  {
    type: "icon-array-builder",
    name: "Icon array builder",
    config: iconArrayBuilderDemo,
  },
  { type: "frequency-tree", name: "Frequency tree", config: frequencyTreeDemo },
  {
    type: "prevalence-explorer",
    name: "Prevalence explorer",
    config: prevalenceExplorerDemo,
  },
];

function InteractiveWidget({ demo }: { demo: Demo }) {
  const [value, setValue] = useState<JsonValue>();
  const [result, setResult] = useState<WidgetResult>();
  const reducedMotion = useReducedMotion();

  return widgetRegistry[demo.type].render(demo.config, {
    value,
    result,
    locked: result?.complete ?? false,
    onChange: setValue,
    onComplete: setResult,
    context: {
      results: demo.results ?? {},
      seed: 42,
      reducedMotion,
      misconceptions,
    },
  });
}

function Preview({ demo }: { demo: Demo }) {
  const [revision, setRevision] = useState(0);
  return (
    <>
      <StepFrame prompt={demo.name} stage>
        <InteractiveWidget key={revision} demo={demo} />
      </StepFrame>
      <Button onClick={() => setRevision((count) => count + 1)}>
        Reset {demo.name.toLowerCase()} demo
      </Button>
    </>
  );
}

export default function WidgetGallery() {
  return (
    <>
      <h1>Widget gallery</h1>
      {demos.map((demo) => (
        <Preview key={demo.type} demo={demo} />
      ))}
    </>
  );
}
