import { Navigate, useParams } from "react-router";
import { lessons } from "../content/course";
import { LessonPlayer } from "../engine/LessonPlayer";

export default function LessonPage() {
  const { slug } = useParams();
  const lesson = lessons.find((entry) => entry.slug === slug);
  if (!lesson) return <Navigate to="/" replace />;
  return <LessonPlayer key={lesson.slug} lesson={lesson} />;
}
