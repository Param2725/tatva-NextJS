import { useEffect, useEffectEvent, useState } from "react";

/**
 * Runs `next` on a timer. The returned props pause it while someone points at
 * or focuses the content. It stays off for people who prefer reduced motion.
 * Changing `restartKey` starts the wait again, for example after a click.
 */
export function useAutoplay(next: () => void, interval: number, restartKey?: unknown) {
  const [isPaused, setIsPaused] = useState(false);
  const onTick = useEffectEvent(next);

  useEffect(() => {
    if (isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => onTick(), interval);
    return () => clearInterval(timer);
  }, [isPaused, interval, restartKey]);

  return {
    onMouseEnter: () => setIsPaused(true),
    onMouseLeave: () => setIsPaused(false),
    onFocus: () => setIsPaused(true),
    onBlur: () => setIsPaused(false),
  };
}
