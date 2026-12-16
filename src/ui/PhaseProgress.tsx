import styles from "./controls.module.css";

const labels = {
  commit: "Guess",
  build: "Build",
  reconcile: "Compare",
  explain: "Explain",
  transfer: "Practice",
};

export type ProgressPhase = keyof typeof labels;

export function PhaseProgress({
  phases,
  custom,
  current,
}: {
  custom?: Partial<Record<ProgressPhase, string>>;
  phases: readonly ProgressPhase[];
  current?: ProgressPhase;
}) {
  return (
    <div role="group" aria-label="Lesson progress">
      <ol className={styles.progress}>
        {phases.map((phase) => (
          <li key={phase} aria-current={phase === current ? "step" : undefined}>
            {custom?.[phase] ?? labels[phase]}
          </li>
        ))}
      </ol>
    </div>
  );
}
