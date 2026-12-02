import type { ReactNode } from "react";
import styles from "./controls.module.css";

export function FeedbackCallout({
  title,
  tone,
  children,
}: {
  title?: string;
  tone?: "correct";
  children: ReactNode;
}) {
  return (
    <div className={styles.feedback}>
      {title && <strong data-tone={tone}>{title}</strong>}
      {children}
    </div>
  );
}
