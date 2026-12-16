"use client";

import { useEffect, useState } from "react";

/**
 * Delays a fast-changing value (search boxes, sliders) so filtering and
 * storage writes don't run on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    if (Object.is(value, debounced)) return;
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]); // eslint-disable-line react-hooks/exhaustive-deps -- compare inside; including debounced would reschedule unnecessarily

  return debounced;
}
