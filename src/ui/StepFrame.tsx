import { useId, type ReactNode } from "react";
import styles from "./controls.module.css";

export function StepFrame({
  prompt,
  id,
  stage,
  children,
}: {
  prompt?: string;
  id?: string;
  stage?: boolean;
  children: ReactNode;
}) {
  const label = useId();
  return (
    <section
      className={styles.step}
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-labelledby={prompt ? label : undefined}
    >
      {prompt && <h2 id={label}>{prompt}</h2>}
      <div className={stage ? styles.stage : undefined}>{children}</div>
    </section>
  );
}
