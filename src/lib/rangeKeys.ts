import type { KeyboardEvent } from "react";
import { clamp } from "./dates";

export function rangeKeys(
  current: number,
  min: number,
  max: number,
  change: (value: number) => void,
) {
  return (event: KeyboardEvent) => {
    const target = {
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      Home: min,
      End: max,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    change(clamp(target, min, max));
  };
}
