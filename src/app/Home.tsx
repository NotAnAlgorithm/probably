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
      <PositiveTestPreview />
      <section className={styles.course} aria-labelledby="course-title">
        <h2 id="course-title">The course</h2>
        <p>
          For a before-and-after comparison, try five questions before starting
          the lessons.
        </p>
        <Link className={styles.lessonLink} to="/check">
          Take the quick check
        </Link>
        <ol>
          {courseOutline.map(({ slug, title, minutes, last }) => (
            <li key={slug}>
              <Link className={styles.lessonLink} to={`/learn/${slug}`}>
                {title}{" "}
                <span className={styles.status}>
                  {lessonStatus(slug, last)}
                </span>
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
