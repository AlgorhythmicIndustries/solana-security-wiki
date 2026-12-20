import { useSyncExternalStore } from "react";

const wide = window.matchMedia("(min-width: 80rem)");

function subscribe(onChange: () => void) {
  wide.addEventListener("change", onChange);
  return () => wide.removeEventListener("change", onChange);
}

export function useWideScreen() {
  return useSyncExternalStore(subscribe, () => wide.matches);
}
