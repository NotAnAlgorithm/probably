import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { lessons } from "../content/course";
import { LessonPlayer } from "../engine/LessonPlayer";
import type { Lesson } from "../engine/types";
import { NotFound } from "./NotFound";
import {
  attemptBaseline,
  currentBaseline,
  saveAttemptBaseline,
} from "./checkpointBaseline";

function CheckpointPlayer({
  lesson,
  revisitStep,
}: {
  lesson: Lesson;
  revisitStep?: string;
}) {
  const [baseline, setBaseline] = useState(attemptBaseline);
  useEffect(() => saveAttemptBaseline(baseline), [baseline]);
  return (
    <LessonPlayer
      lesson={lesson}
      revisitStep={revisitStep}
      baseline={baseline ?? undefined}
      onReset={() => setBaseline(currentBaseline())}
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
    <LessonPlayer key={key} lesson={lesson} revisitStep={revisitStep} />
  );
}
