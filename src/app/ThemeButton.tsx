import { useState, useSyncExternalStore } from "react";
import { Button } from "../ui/Button";

const darkMode = "(prefers-color-scheme: dark)";

function subscribe(notify: () => void) {
  const preference = window.matchMedia?.(darkMode);
  preference?.addEventListener("change", notify);
  return () => preference?.removeEventListener("change", notify);
}

function systemIsDark() {
  return window.matchMedia?.(darkMode).matches ?? false;
}

export function ThemeButton({ className }: { className?: string }) {
  const [preference, setPreference] = useState(() =>
    typeof document === "undefined"
      ? undefined
      : document.documentElement.dataset.theme,
  );
  const systemDark = useSyncExternalStore(subscribe, systemIsDark, () => false);
  const isDark = preference === undefined ? systemDark : preference === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Button
      className={className}
      aria-label={label}
      title={label}
      onClick={() => {
        const theme = isDark ? "light" : "dark";
        document.documentElement.dataset.theme = theme;
        setPreference(theme);
        try {
          window.localStorage.setItem("pl:theme", theme);
        } catch {
          // The choice still applies for this visit.
        }
      }}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </>
        ) : (
          <path d="M20.6 15.1A8.7 8.7 0 0 1 8.9 3.4 9 9 0 1 0 20.6 15.1Z" />
        )}
      </svg>
    </Button>
  );
}
