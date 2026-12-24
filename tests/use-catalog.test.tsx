import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import { useCatalog } from '../src/catalog/useCatalog';
import type { LoadPage } from '../src/catalog/model';
import { makePage, makeProduct } from './fixtures';

test('loads the next page on demand without requesting a page beyond the total', async () => {
  const loadPage = jest.fn<ReturnType<LoadPage>, Parameters<LoadPage>>(async ({ page }) =>
    makePage(page, 2, [makeProduct({ id: 'ssd-' + page })])
  );
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  const { result } = await renderHook(() => useCatalog(loadPage), { wrapper: Wrapper });

  await waitFor(() => expect(result.current.items.map(({ id }) => id)).toEqual(['ssd-1']));
  expect(loadPage).toHaveBeenCalledTimes(1);
  await act(async () => {
    result.current.loadMore();
    result.current.loadMore();
  });
  await waitFor(() => expect(result.current.items.map(({ id }) => id)).toEqual(['ssd-1', 'ssd-2']));
  await act(async () => result.current.loadMore());
  expect(loadPage.mock.calls.map(([{ page }]) => page)).toEqual([1, 2]);
});
