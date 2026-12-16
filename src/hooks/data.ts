import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useRef, useState } from "react";
import { api } from "../api/client";
export const CheckingSession = createContext(false);
export function useData<T = any>(path: string, interval?: number) {
  const checking = useContext(CheckingSession);
  const result = useQuery<T>({
    queryKey: [path],
    queryFn: () => api(path),
    enabled: !!path && !checking,
    // An offline session check must settle so protected routes can show sign-in.
    networkMode: path === "/auth/me" ? "always" : "online",
    retry: false,
    refetchInterval: interval || false,
    staleTime: 15000,
  });
  return { ...result, waitingForSession: checking && !!path };
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false),
    lock = useRef(false),
    client = useQueryClient();
  async function run(fn: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setDone(false);
    try {
      await fn();
      setDone(true);
      void client.invalidateQueries({
        predicate: (q) => q.queryKey[0] !== "/auth/me",
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return { busy, error, done, run, setDone };
}
