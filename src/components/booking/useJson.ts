"use client";

import { useEffect, useState } from "react";

interface State<T> {
  url: string | null;
  data?: T;
  error?: boolean;
}

/** Tiny fetch hook: aborts stale requests, derives "loading" instead of storing it. */
export function useJson<T>(url: string | null) {
  const [state, setState] = useState<State<T>>({ url: null });

  useEffect(() => {
    if (!url) return;
    const ac = new AbortController();
    fetch(url, { signal: ac.signal, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => setState({ url, data }))
      .catch(() => {
        if (!ac.signal.aborted) setState({ url, error: true });
      });
    return () => ac.abort();
  }, [url]);

  const current = state.url === url ? state : { url };
  return {
    data: current.data,
    error: Boolean(current.error),
    loading: Boolean(url) && !current.data && !current.error,
  };
}
