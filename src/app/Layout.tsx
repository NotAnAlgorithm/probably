import { useRef } from "react";
import { Link, Outlet } from "react-router";
import { ThemeButton } from "./ThemeButton";
import styles from "./Layout.module.css";

export function Layout() {
  const main = useRef<HTMLElement>(null);

  return (
    <>
      <header className={styles.header}>
        <div className={`${styles.column} ${styles.headerContent}`}>
          <a
            className={styles.skipLink}
            href="#main-content"
            onClick={(event) => {
              // Changing the fragment would navigate the hash router.
              event.preventDefault();
              main.current?.focus();
            }}
          >
            Skip to main content
          </a>
          <Link className={styles.homeLink} to="/">
            Probably
          </Link>
          <ThemeButton className={styles.themeButton} />
        </div>
      </header>
      <main
        className={`${styles.column} ${styles.main}`}
        id="main-content"
        ref={main}
        tabIndex={-1}
      >
        <Outlet />
      </main>
    </>
  );
}
