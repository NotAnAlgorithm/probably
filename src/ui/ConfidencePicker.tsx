import type { Confidence } from "../lib/prob/calibration";
import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: 0.5, label: "Guessing (50%)" },
  { value: 0.7, label: "Leaning (70%)" },
  { value: 0.9, label: "Fairly sure (90%)" },
  { value: 0.99, label: "Certain (99%)" },
] as const;

export function ConfidencePicker({
  value,
  hint,
  onChange,
}: {
  value?: Confidence;
  hint?: string;
  onChange: (value: Confidence) => void;
}) {
  return (
    <SegmentedControl
      label="How sure are you?"
      description={hint}
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}
