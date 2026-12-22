import { useEffect, useState } from "react";

/** Aktuelle Zeit in ms, wird alle `everyMs` neu gesetzt (für "Position ist aktuell"). */
export function useNow(everyMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}
