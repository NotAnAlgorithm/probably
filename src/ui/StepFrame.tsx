import { useId, type ReactNode } from "react";
import styles from "./controls.module.css";

export function StepFrame({
  prompt,
  id,
  stage,
  describedBy,
  after,
  children,
}: {
  prompt?: string;
  id?: string;
  stage?: boolean;
  describedBy?: string;
  after?: ReactNode;
  children: ReactNode;
}) {
  const label = useId();
  return (
    <section
      className={styles.step}
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-labelledby={prompt ? label : undefined}
      aria-describedby={describedBy}
    >
      {prompt && <h2 id={label}>{prompt}</h2>}
      <div className={stage ? styles.stage : styles.reading}>{children}</div>
      {after}
    </section>
  );
}
