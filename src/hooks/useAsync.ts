import { useCallback, useEffect, useEffectEvent, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };

type Settled<T> = Exclude<AsyncState<T>, { status: "loading" }>;

/**
 * Runs `load` on mount and whenever `key` changes; `retry` runs it again.
 * Each result is tagged with the request that produced it, so a stale
 * response is ignored and the state reads "loading" until the current one settles.
 */
export function useAsync<T>(load: () => Promise<T>, key: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ tag: string; state: Settled<T> } | null>(null);
  const tag = `${key}#${attempt}`;
  const runLoad = useEffectEvent(load);

  useEffect(() => {
    let active = true;
    runLoad().then(
      (data) => {
        if (active) setResult({ tag, state: { status: "success", data } });
      },
      (error: unknown) => {
        if (active) {
          const reason = error instanceof Error ? error : new Error(String(error));
          setResult({ tag, state: { status: "error", error: reason } });
        }
      }
    );
    return () => {
      active = false;
    };
  }, [tag]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const state: AsyncState<T> = result?.tag === tag ? result.state : { status: "loading" };
  return [state, retry] as const;
}
