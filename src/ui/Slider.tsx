import { useId } from "react";
import styles from "./controls.module.css";

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  formatValue?: (value: number) => string;
  value: number;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  min,
  max,
  step,
  unit,
  formatValue,
  value,
  onChange,
}: SliderProps) {
  const id = useId();
  const display = formatValue
    ? formatValue(value)
    : unit === "%"
      ? `${value}%`
      : `${value} ${unit}`.trimEnd();

  return (
    <div className={styles.slider}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id} aria-live="off">
        {display}
      </output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          const direction =
            event.key === "ArrowRight" || event.key === "ArrowUp"
              ? 1
              : event.key === "ArrowLeft" || event.key === "ArrowDown"
                ? -1
                : 0;
          if (!direction) return;
          event.preventDefault();
          const control = event.currentTarget;
          control.value = String(
            value + direction * step * (event.shiftKey ? 10 : 1),
          );
          onChange(control.valueAsNumber);
          control.value = String(value);
        }}
      />
    </div>
  );
}
