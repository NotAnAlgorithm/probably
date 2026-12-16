import { Link } from "react-router";
import styles from "./Home.module.css";

export function Home() {
  return (
    <>
      <h1>Thinking in chances</h1>
      <p>
        Five interactive lessons on chance, conditional probability and base
        rates are in development.
      </p>
      <p>
        <Link className={styles.lessonLink} to="/learn/positive-test">
          Try The positive test
        </Link>
      </p>
      <p>
        <Link className={styles.lessonLink} to="/learn/streaks">
          Try Streaks happen
        </Link>
      </p>
      <p>
        <Link className={styles.lessonLink} to="/learn/small-samples">
          Try Small samples swing more
        </Link>
      </p>
      <p>
        <Link className={styles.lessonLink} to="/learn/out-of-whom">
          Try Out of whom?
        </Link>
      </p>
    </>
  );
}
