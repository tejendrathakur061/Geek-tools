"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";

const RECENT_KEY = "geektools:recent";
const MAX_RECENT = 10;

export function useRecentlyUsed() {
  const [recent, setRecent] = useLocalStorage<string[]>(RECENT_KEY, []);

  const addRecent = useCallback(
    (slug: string) => {
      setRecent((prev) => [slug, ...prev.filter((item) => item !== slug)].slice(0, MAX_RECENT));
    },
    [setRecent],
  );

  const clearRecent = useCallback(() => {
    setRecent([]);
  }, [setRecent]);

  return { recent, addRecent, clearRecent };
}
