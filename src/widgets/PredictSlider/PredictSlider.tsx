import type { WidgetProps } from "../../engine/types";
import { Button } from "../../ui/Button";
import { ConfidencePicker } from "../../ui/ConfidencePicker";
import { Slider } from "../../ui/Slider";
import styles from "../widget.module.css";
import { completePrediction } from "./logic";
import type { PredictSliderConfig, PredictValue } from "./schema";

export function PredictSlider({
  config,
  value,
  onChange,
  onComplete,
  result,
  locked,
}: WidgetProps<PredictSliderConfig, PredictValue>) {
  const draft = value ?? { prediction: config.min };
  const submission = completePrediction(config, draft);

  if (locked || result?.complete) {
    return (
      <div className={styles.stack}>
        {config.description && <p>{config.description}</p>}
        <p>{config.label}</p>
        <p>
          Your guess:{" "}
          {typeof result?.value === "number" && (
            <strong className={styles.figure}>
              {result.value}
              {config.unit === "%" ? "%" : ` ${config.unit}`}
            </strong>
          )}
        </p>
        {result?.confidence !== undefined && (
          <p>Confidence: {Math.round(result.confidence * 100)}%</p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      {config.description && <p>{config.description}</p>}
      <div className={styles.stretch}>
        <Slider
          {...config}
          value={draft.prediction}
          onChange={(prediction) => onChange({ ...draft, prediction })}
        />
      </div>
      <ConfidencePicker
        hint={config.confidenceHint}
        value={draft.confidence}
        onChange={(confidence) => onChange({ ...draft, confidence })}
      />
      <Button
        disabled={!submission}
        onClick={() => submission && onComplete(submission)}
      >
        Lock in my guess
      </Button>
    </div>
  );
}
