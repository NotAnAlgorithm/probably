import type { Confidence } from "../lib/prob/calibration";
import { SegmentedControl } from "./SegmentedControl";

const estimates = [
  { value: 0.5, label: "Guessing" },
  { value: 0.7, label: "Leaning" },
  { value: 0.9, label: "Fairly sure" },
  { value: 0.99, label: "Very sure" },
] as const;
const options = [
  { value: 0.33, label: "Low chance (33%)" },
  { value: 0.5, label: "Even chance (50%)" },
  { value: 0.7, label: "Leaning (70%)" },
  { value: 0.9, label: "Fairly sure (90%)" },
  { value: 0.99, label: "Certain (99%)" },
] as const;

export function ConfidencePicker({
  value,
  hint,
  estimate = false,
  onChange,
}: {
  value?: Confidence;
  estimate?: boolean;
  hint?: string;
  onChange: (value: Confidence) => void;
}) {
  return (
    <SegmentedControl
      label="How sure are you?"
      description={hint ?? "Choose the chance that your answer is correct."}
      options={estimate ? estimates : options}
      value={value}
      onChange={onChange}
    />
  );
}
