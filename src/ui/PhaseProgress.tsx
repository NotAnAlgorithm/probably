import styles from "./controls.module.css";

const labels = {
  commit: "Commit",
  build: "Build",
  reconcile: "Reconcile",
  explain: "Explain",
  transfer: "Transfer",
};

export type ProgressPhase = keyof typeof labels;

export function PhaseProgress({
  phases,
  current,
}: {
  phases: readonly ProgressPhase[];
  current?: ProgressPhase;
}) {
  return (
    <div role="group" aria-label="Lesson progress">
      <ol className={styles.progress}>
        {phases.map((phase) => (
          <li key={phase} aria-current={phase === current ? "step" : undefined}>
            {labels[phase]}
          </li>
        ))}
      </ol>
    </div>
  );
}
