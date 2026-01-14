import { useRef, useCallback } from "react";
import type { SortingAttemptSnapshot } from "./types";

export function useFirstAttempt(onFirstAttempt?: (snap: SortingAttemptSnapshot) => void) {
  const sentRef = useRef(false);

  return useCallback((snap: SortingAttemptSnapshot) => {
    if (sentRef.current) return;
    sentRef.current = true;
    onFirstAttempt?.(snap);
  }, [onFirstAttempt]);
}
