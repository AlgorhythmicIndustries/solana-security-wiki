import { useSyncExternalStore } from "react";

const wide =
  typeof window !== "undefined" && window.matchMedia("(min-width: 80rem)");

function subscribe(onChange: () => void) {
  if (!wide) return () => {};
  wide.addEventListener("change", onChange);
  return () => wide.removeEventListener("change", onChange);
}

export function useWideScreen() {
  return useSyncExternalStore(
    subscribe,
    () => wide && wide.matches,
    () => false,
  );
}
