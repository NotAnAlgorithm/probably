import { memo, useMemo, useRef, type PointerEvent } from "react";
import { shuffle } from "../lib/prob/rng";
import {
  cellsAlongStroke,
  layoutCrowd,
  type CrowdAttribute,
  type CrowdPerson,
} from "./crowdLayout";
import styles from "./CrowdGrid.module.css";

const pitch = 22;
const ringedConditionRadius = 5.5;
const bareConditionRadius = 6.25;
const resultRadius = 8;

interface CrowdPainting {
  eligible: ReadonlySet<number>;
  onStroke: (ids: number[], start: boolean) => void;
}

const CrowdMark = memo(function CrowdMark({
  id,
  has,
  positive,
  x,
  y,
  animate,
  dimmed,
}: CrowdPerson & { x: number; y: number; animate: boolean; dimmed: boolean }) {
  return (
    <g
      className={styles.person}
      data-person-id={id}
      data-animate={animate ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      {has ? (
        <circle
          r={positive ? ringedConditionRadius : bareConditionRadius}
          className={styles.has}
        />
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
      {positive && <circle r={resultRadius} className={styles.positive} />}
    </g>
  );
});

export function CrowdGrid({
  people,
  seed,
  groupBy,
  initialGroupBy,
  grouped = false,
  highlight,
  animate = false,
  painting,
}: {
  people: readonly CrowdPerson[];
  seed: number;
  groupBy?: CrowdAttribute;
  initialGroupBy?: CrowdAttribute;
  grouped?: boolean;
  highlight?: CrowdAttribute;
  animate?: boolean;
  painting?: CrowdPainting;
}) {
  const stroke = useRef<{ pointerId: number; slot: number } | null>(null);
  const size = people.length;
  const order = useMemo(
    () =>
      shuffle(
        Array.from({ length: size }, (_, index) => index),
        seed,
      ),
    [seed, size],
  );
  const crowd = order.map((index) => people[index]);
  if (!size) return null;
  const layout = layoutCrowd(crowd, grouped ? groupBy : initialGroupBy);
  const { columns, slots } = layout;
  const otherGroup = grouped ? initialGroupBy : groupBy;
  // Reserve enough space for either grouping so only the marks move.
  const rows = otherGroup
    ? Math.max(layout.rows, layoutCrowd(crowd, otherGroup).rows)
    : layout.rows;

  function slotAt(event: PointerEvent<SVGSVGElement>) {
    const transform = event.currentTarget.getScreenCTM();
    if (!transform) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      transform.inverse(),
    );
    const column = Math.floor(point.x / pitch);
    const row = Math.floor(point.y / pitch);
    if (column >= 0 && column < columns && row >= 0 && row < rows)
      return row * columns + column;
  }

  function end(event: PointerEvent<SVGSVGElement>) {
    if (stroke.current?.pointerId === event.pointerId) stroke.current = null;
  }

  const handlers = painting && {
    onPointerDown(event: PointerEvent<SVGSVGElement>) {
      if (event.button !== 0 || stroke.current) return;
      const slot = slotAt(event);
      if (slot === undefined) return;
      const person = crowd[slots.indexOf(slot)];
      if (!person || !painting.eligible.has(person.id)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      stroke.current = { pointerId: event.pointerId, slot };
      painting.onStroke([person.id], true);
    },
    onPointerMove(event: PointerEvent<SVGSVGElement>) {
      const current = stroke.current;
      if (!current || current.pointerId !== event.pointerId) return;
      const slot = slotAt(event);
      if (slot === undefined || slot === current.slot) return;
      const ids = cellsAlongStroke(current.slot, slot, columns).flatMap(
        (cell) => {
          const person = crowd[slots.indexOf(cell)];
          return person && painting.eligible.has(person.id) ? [person.id] : [];
        },
      );
      current.slot = slot;
      if (ids.length) painting.onStroke(ids, false);
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };

  return (
    <svg
      className={styles.grid}
      viewBox={`0 0 ${columns * pitch} ${rows * pitch}`}
      aria-hidden="true"
      data-paintable={painting ? "true" : undefined}
      {...handlers}
    >
      {crowd.map((person, index) => {
        const slot = slots[index];
        const x = ((slot % columns) + 0.5) * pitch;
        const y = (Math.floor(slot / columns) + 0.5) * pitch;
        return (
          <CrowdMark
            key={person.id}
            {...person}
            x={x}
            y={y}
            animate={animate}
            dimmed={Boolean(
              (painting && !painting.eligible.has(person.id)) ||
              (highlight && !person[highlight]),
            )}
          />
        );
      })}
      {painting && (
        <rect
          className={styles.paintSurface}
          width={columns * pitch}
          height={rows * pitch}
        />
      )}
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
          <circle r={bareConditionRadius} className={styles.has} />
        </svg>
        {has}
      </li>
      <li>
        <svg viewBox="-11 -11 22 22" aria-hidden="true">
          <circle r={resultRadius} className={styles.positive} />
        </svg>
        {positive}
      </li>
    </ul>
  );
}
