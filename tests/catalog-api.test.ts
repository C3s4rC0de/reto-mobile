import { fetchCatalogPage } from '../src/adapters/catalogApi';
import { makePage } from './fixtures';

afterEach(() => jest.restoreAllMocks());

test('requests the page and forwards its abort signal', async () => {
  const result = makePage(2, 4);
  const signal = new AbortController().signal;
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(result)));

  await expect(
    fetchCatalogPage({ page: 2, pageSize: 20, simulate: 'slow', signal })
  ).resolves.toEqual(result);
  expect(fetch).toHaveBeenCalledWith(
    'https://www.cyberpuerta.mx/api-internal/hiring/catalog?page=2&pageSize=20&simulate=slow',
    { signal }
  );
});

test.each([
  [400, false],
  [500, true],
])('classifies HTTP %i for retry', async (status, retryable) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status }));

  await expect(
    fetchCatalogPage({ page: 1, pageSize: 20, signal: new AbortController().signal })
  ).rejects.toMatchObject({ retryable });
});

test('preserves aborts and classifies other network failures as retryable', async () => {
  const error = new Error('Request interrupted');
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(error);
  const controller = new AbortController();
  const request = { page: 1, pageSize: 20, signal: controller.signal };

  await expect(fetchCatalogPage(request)).rejects.toMatchObject({ retryable: true });
  controller.abort();
  await expect(fetchCatalogPage(request)).rejects.toBe(error);
});
