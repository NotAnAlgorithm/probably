import { useEffect, useState } from "react";
import { courseOutline } from "../content/courseOutline";
import styles from "./Home.module.css";
import { Link, useParams, useSearchParams } from "react-router";
import { lessons } from "../content/course";
import { LessonPlayer } from "../engine/LessonPlayer";
import type { Lesson } from "../engine/types";
import { NotFound } from "./NotFound";
import {
  attemptBaseline,
  attemptTiming,
  currentTiming,
  saveAttemptTiming,
  currentBaseline,
  saveAttemptBaseline,
} from "./checkpointBaseline";

function RecapLinks({ slug }: { slug: string }) {
  const index = courseOutline.findIndex((entry) => entry.slug === slug);
  const next = index < 0 ? undefined : courseOutline[index + 1];
  return (
    <>
      {next && (
        <>
          <Link className={styles.lessonLink} to={"/learn/" + next.slug}>
            Continue to {next.title}
          </Link>
          <br />
        </>
      )}
      <Link className={styles.lessonLink} to="/">
        Back to the course
      </Link>
    </>
  );
}
function CheckpointPlayer({
  lesson,
  revisitStep,
}: {
  lesson: Lesson;
  revisitStep?: string;
}) {
  const [baseline, setBaseline] = useState(attemptBaseline);
  const [timing, setTiming] = useState(attemptTiming);
  useEffect(() => saveAttemptTiming(timing), [timing]);
  useEffect(() => saveAttemptBaseline(baseline), [baseline]);
  return (
    <LessonPlayer
      recapAction={<RecapLinks slug={lesson.slug} />}
      lesson={lesson}
      revisitStep={revisitStep}
      baseline={baseline ?? undefined}
      baselineTiming={timing}
      onReset={() => {
        setBaseline(currentBaseline());
        setTiming(currentTiming());
      }}
    />
  );
}

export default function LessonPage() {
  const { slug } = useParams();
  const [query] = useSearchParams();
  const lesson = lessons.find((entry) => entry.slug === slug);
  if (!lesson) return <NotFound />;
  const revisitStep = query.get("step") ?? undefined;
  const key = `${lesson.slug}:${revisitStep ?? ""}`;
  return lesson.slug === "checkpoint" ? (
    <CheckpointPlayer key={key} lesson={lesson} revisitStep={revisitStep} />
  ) : (
    <LessonPlayer
      recapAction={<RecapLinks slug={lesson.slug} />}
      key={key}
      lesson={lesson}
      revisitStep={revisitStep}
    />
  );
}
