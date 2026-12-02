import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const preference = window.matchMedia?.(query);
  preference?.addEventListener("change", notify);
  return () => preference?.removeEventListener("change", notify);
}

function snapshot() {
  return window.matchMedia?.(query).matches ?? false;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
