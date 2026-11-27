import { useCallback, useEffect, useRef, useState } from 'react';

interface Options {
  interval?: number;
  enabled?: boolean;
  deps?: unknown[];
}

interface State<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
}

/**
 * Carga datos y, si `interval` > 0, los vuelve a pedir cada `interval` ms
 * (la siguiente petición se programa al terminar la anterior: nunca se empalman).
 * Si una recarga falla se conservan los últimos datos y se expone `error`.
 */
export function usePolling<T>(fetcher: (signal: AbortSignal) => Promise<T>, { interval = 0, enabled = true, deps = [] }: Options = {}) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: enabled });
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const mutate = useCallback(
    (updater: (data: T) => T) => setState((s) => (s.data ? { ...s, data: updater(s.data) } : s)),
    [],
  );

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController;

    const run = async () => {
      controller = new AbortController();
      try {
        const data = await fetcherRef.current(controller.signal);
        if (!cancelled) setState({ data, error: null, loading: false });
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) return;
        setState((s) => ({ data: s.data, error: err as Error, loading: false }));
      }
      if (!cancelled && interval > 0) timer = setTimeout(run, interval);
    };

    run();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interval, enabled, tick, ...deps]);

  return { ...state, refresh, mutate };
}
