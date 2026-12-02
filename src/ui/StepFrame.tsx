import { useId, type ReactNode } from "react";
import styles from "./controls.module.css";

export function StepFrame({
  prompt,
  stage,
  children,
}: {
  prompt?: string;
  stage?: boolean;
  children: ReactNode;
}) {
  const label = useId();
  return (
    <section
      className={styles.step}
      aria-labelledby={prompt ? label : undefined}
    >
      {prompt && <h2 id={label}>{prompt}</h2>}
      <div className={stage ? styles.stage : undefined}>{children}</div>
    </section>
  );
}
