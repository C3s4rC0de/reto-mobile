import { useQueries } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { CatalogError, mergeProducts, LoadPage, Simulation } from './model';

const pageSize = 20;
const searchBatchSize = 3;

export function isLiveCatalogPage(queryKey: readonly unknown[]) {
  return queryKey[0] === 'catalog' && queryKey[1] === undefined && queryKey[2] === pageSize;
}

function pageQuery(loadPage: LoadPage, page: number, simulate?: Simulation) {
  return {
    queryKey: ['catalog', simulate, pageSize, page],
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      loadPage({ page, pageSize, simulate, signal }),
    staleTime: 60_000,
    retry: (count: number, error: Error) =>
      !simulate && count < 1 && error instanceof CatalogError && error.retryable,
  };
}

type CatalogOptions = { simulate?: Simulation; searchAll?: boolean; targetId?: string };

export function useCatalog(
  loadPage: LoadPage,
  { simulate, searchAll, targetId }: CatalogOptions = {}
) {
  const [pageCount, setPageCount] = useState(1);
  const pages = useQueries({
    queries: Array.from({ length: pageCount }, (_, index) =>
      pageQuery(loadPage, index + 1, simulate)
    ),
  });
  const meta = pages[0].data?.meta;
  const last = pages[pages.length - 1];
  const failed = pages.filter((page) => page.isError);
  const totalPages = meta?.totalPages ?? 1;
  const hasMore = pageCount < totalPages;
  const batchReady = pages.every((page) => page.data !== undefined);
  const items = mergeProducts(pages.map((page) => page.data));
  const target = targetId ? items.find(({ id }) => id === targetId) : undefined;
  const shouldScan = searchAll || (!!targetId && !target);

  useEffect(() => {
    if (shouldScan && batchReady && hasMore) {
      const timer = setTimeout(
        () => setPageCount(Math.min(pageCount + searchBatchSize, totalPages)),
        0
      );
      return () => clearTimeout(timer);
    }
  }, [shouldScan, batchReady, hasMore, pageCount, totalPages]);

  function loadMore() {
    if (!shouldScan && last.isSuccess && hasMore) setPageCount(pageCount + 1);
  }

  return {
    items,
    target,
    total: meta?.total,
    retry: failed.length ? () => failed.forEach((page) => void page.refetch()) : undefined,
    paused: pages.some((page) => page.isPaused),
    loading: shouldScan ? !batchReady || hasMore : last.isPending,
    loadMore,
  };
}
