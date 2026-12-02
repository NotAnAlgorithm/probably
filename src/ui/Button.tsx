import type { ComponentPropsWithoutRef } from "react";
import styles from "./controls.module.css";

export function Button({
  className,
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, className].filter(Boolean).join(" ")}
    />
  );
}
