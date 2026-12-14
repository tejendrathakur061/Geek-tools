"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";

const FAVORITES_KEY = "geektools:favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>(FAVORITES_KEY, []);

  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);

  const toggleFavorite = useCallback(
    (slug: string) => {
      setFavorites((prev) =>
        prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
      );
    },
    [setFavorites],
  );

  return { favorites, isFavorite, toggleFavorite };
}
