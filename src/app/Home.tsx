import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router";
import { readProgress, stepProgress } from "../engine/storage";
import { courseOutline } from "../content/courseOutline";
import { PositiveTestPreview } from "./PositiveTestPreview";
import styles from "./Home.module.css";

function lessonStatus(slug: string, last: string) {
  const progress = readProgress(slug);
  const final = stepProgress(progress, last);
  if (final?.result?.complete && !final.awaitingNext) return "Completed";
  return Object.keys(progress).length ? "Continue" : "";
}
export function Home() {
  const lessons = courseOutline.map((lesson) => ({
    ...lesson,
    status: lessonStatus(lesson.slug, lesson.last),
  }));
  const started = lessons.some((lesson) => lesson.status);
  const next =
    lessons.find((lesson) => lesson.status === "Continue") ??
    lessons.find((lesson) => !lesson.status);
  const check = lessonStatus("quick-check", "baseline");
  const recommendCheck = !started && check !== "Completed";
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Thinking in chances
      </h1>
      <p>Explore chance and uncertainty in five short, interactive lessons.</p>
      {recommendCheck && (
        <p>
          Start with five quick questions. At the end, you can compare your
          answers and see what changed.
        </p>
      )}
      <nav aria-label="Course actions" className={styles.actions}>
        <Link
          className={recommendCheck ? styles.primary : styles.secondary}
          to="/check"
        >
          {check === "Completed"
            ? "Quick check complete"
            : check === "Continue"
              ? "Continue the quick check"
              : "Take the quick check"}
        </Link>
        <Link
          className={recommendCheck ? styles.secondary : styles.primary}
          to={next ? "/learn/" + next.slug : "/learn/checkpoint"}
        >
          {!next
            ? "Review the checkpoint"
            : started
              ? "Continue learning"
              : "Start the course"}
        </Link>
      </nav>
      <PositiveTestPreview />
      <section className={styles.course} aria-labelledby="course-title">
        <h2 id="course-title">The course</h2>
        <ol>
          {lessons.map(({ slug, title, minutes, status }) => (
            <li key={slug}>
              <Link className={styles.lessonLink} to={`/learn/${slug}`}>
                {title} <span className={styles.status}>{status}</span>
              </Link>{" "}
              <span>{minutes} min</span>
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.course} aria-labelledby="course-about">
        <h2 id="course-about">About</h2>
        <p>
          Thinking in chances is a free course about probability. Make a guess,
          work through an example, then try the idea in a new situation. The
          lessons and your progress work in your browser.
        </p>
      </section>
      <footer className={styles.footer}>
        <a href="https://github.com/NotAnAlgorithm/probably/blob/main/LICENSE">
          MIT code license
        </a>
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0 lessons
        </a>
        <a href="https://github.com/NotAnAlgorithm/probably/blob/main/ATTRIBUTION.md">
          Attributions
        </a>
      </footer>
    </>
  );
}
