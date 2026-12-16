import { useLayoutEffect } from "react";
import { startTiming, restartTiming } from "./checkpointBaseline";
import { Link } from "react-router";
import { quickCheckLesson } from "../content/quickCheck";
import { LessonPlayer } from "../engine/LessonPlayer";

export default function CheckPage() {
  useLayoutEffect(startTiming, []);
  return (
    <>
      <p>
        <Link to="/learn/streaks">Skip to the first lesson</Link>
      </p>
      <LessonPlayer
        onReset={restartTiming}
        lesson={quickCheckLesson}
        recapAction={<Link to="/learn/streaks">Start the first lesson</Link>}
      />
    </>
  );
}
