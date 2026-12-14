import { useId, type ReactNode } from "react";
import styles from "./controls.module.css";

interface SegmentedControlProps<Value extends string | number | boolean> {
  label: string;
  description?: string;
  options: readonly { value: Value; label: ReactNode }[];
  value?: Value;
  onChange: (value: Value) => void;
  stacked?: boolean;
}

export function SegmentedControl<Value extends string | number | boolean>({
  label,
  description,
  options,
  value,
  onChange,
  stacked,
}: SegmentedControlProps<Value>) {
  const name = useId();
  return (
    <fieldset
      className={styles.segments}
      aria-describedby={description ? `${name}-description` : undefined}
    >
      <legend>{label}</legend>
      {description && (
        <p className={styles.description} id={`${name}-description`}>
          {description}
        </p>
      )}
      <div className={stacked ? styles.stacked : styles.options}>
        {options.map((option) => (
          <label className={styles.option} key={String(option.value)}>
            <input
              type="radio"
              name={name}
              value={String(option.value)}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
