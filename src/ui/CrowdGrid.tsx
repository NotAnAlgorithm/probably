import {
  layoutCrowd,
  type CrowdAttribute,
  type CrowdPerson,
} from "./crowdLayout";
import styles from "./CrowdGrid.module.css";

const pitch = 22;

export function CrowdGrid({
  people,
  groupBy,
  grouped = false,
  highlight,
  animate = false,
}: {
  people: readonly CrowdPerson[];
  groupBy?: CrowdAttribute;
  grouped?: boolean;
  highlight?: CrowdAttribute;
  animate?: boolean;
}) {
  if (!people.length) return null;
  const layout = layoutCrowd(people, grouped ? groupBy : undefined);
  const { columns, slots } = layout;
  const rows =
    groupBy && !grouped ? layoutCrowd(people, groupBy).rows : layout.rows;

  return (
    <svg
      className={styles.grid}
      viewBox={`0 0 ${columns * pitch} ${rows * pitch}`}
      aria-hidden="true"
    >
      {people.map((person, index) => {
        const slot = slots[index];
        const x = ((slot % columns) + 0.5) * pitch;
        const y = (Math.floor(slot / columns) + 0.5) * pitch;
        return (
          <g
            key={person.id}
            className={styles.person}
            data-person-id={person.id}
            data-animate={animate ? "true" : undefined}
            data-dimmed={highlight && !person[highlight] ? "true" : undefined}
            style={{ transform: `translate(${x}px, ${y}px)` }}
          >
            {person.has ? (
              <circle r={5.5} className={styles.has} />
            ) : (
              <rect
                x={-2}
                y={-2}
                width={4}
                height={4}
                rx={1}
                className={styles.neutral}
              />
            )}
            {person.positive && <circle r={8} className={styles.positive} />}
          </g>
        );
      })}
    </svg>
  );
}

export function CrowdLegend({
  has,
  positive,
}: {
  has: string;
  positive: string;
}) {
  return (
    <ul className={styles.legend}>
      <li>
        <svg viewBox="-11 -11 22 22" aria-hidden="true">
          <circle r={5.5} className={styles.has} />
        </svg>
        {has}
      </li>
      <li>
        <svg viewBox="-11 -11 22 22" aria-hidden="true">
          <circle r={8} className={styles.positive} />
        </svg>
        {positive}
      </li>
    </ul>
  );
}
