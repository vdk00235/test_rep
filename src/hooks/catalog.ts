import { useInfiniteQuery } from "@tanstack/react-query";
import { CheckingSession } from "./data";
import { useContext, useEffect } from "react";
import { api } from "../api/client";
export function useCatalogPages<T>(path: string, size: number, auto = false) {
  const checking = useContext(CheckingSession);
  const result = useInfiniteQuery({
    queryKey: ["catalog", path, size],
    enabled: !!path && !checking,
    initialPageParam: 1,
    queryFn: ({ pageParam }): Promise<{ items: T[]; total: number }> =>
      api(path + "&page_size=" + size + "&page=" + pageParam),
    getNextPageParam: (last, pages) =>
      pages.length * size < last.total ? pages.length + 1 : undefined,
    staleTime: 60000,
    retry: false,
  });
  const { hasNextPage, isFetching, isError, fetchNextPage } = result;
  useEffect(() => {
    if (auto && hasNextPage && !isFetching && !isError) void fetchNextPage();
  }, [auto, hasNextPage, isFetching, isError, fetchNextPage]);
  return {
    ...result,
    waitingForSession: checking && !!path,
    items: result.data?.pages.flatMap((p) => p.items) ?? [],
  };
}
