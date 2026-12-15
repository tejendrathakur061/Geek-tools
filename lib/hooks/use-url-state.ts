"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function useUrlState<T extends Record<string, string>>(
  defaults: T,
): [T, (updates: Partial<T>) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const defaultsRef = useRef(defaults);
  defaultsRef.current = defaults;

  const readState = (params: URLSearchParams | null): T => {
    const next = { ...defaultsRef.current } as T;
    if (params) {
      for (const key of Object.keys(defaultsRef.current)) {
        const value = params.get(key);
        if (value !== null) {
          (next as Record<string, string>)[key] = value;
        }
      }
    }
    return next;
  };

  const [state, setStateLocal] = useState<T>(() => {
    if (typeof window === "undefined") return defaults;
    return readState(searchParams);
  });

  useEffect(() => {
    setStateLocal(readState(searchParams));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setState = useCallback(
    (updates: Partial<T>) => {
      setStateLocal((prev) => {
        const next = { ...prev, ...updates } as T;

        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        timerRef.current = setTimeout(() => {
          const params = new URLSearchParams(searchParams?.toString() ?? window.location.search);
          for (const key of Object.keys(defaultsRef.current)) {
            params.set(key, String((next as Record<string, string>)[key] ?? ""));
          }
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }, 300);

        return next;
      });
    },
    [router, pathname, searchParams],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return [state, setState];
}
