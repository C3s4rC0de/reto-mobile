import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { CartProvider } from '../src/cart/CartProvider';
import { LinkedProduct } from '../src/catalog/LinkedProduct';
import { CatalogError } from '../src/catalog/model';
import type { LoadPage } from '../src/catalog/model';
import { makePage, makeProduct } from './fixtures';

async function renderLink(
  id: string,
  loadPage: LoadPage,
  client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })
) {
  const onClose = jest.fn();
  await render(
    <QueryClientProvider client={client}>
      <CartProvider storage={{ read: () => [], write: jest.fn() }}>
        <LinkedProduct id={id} loadPage={loadPage} onClose={onClose} />
      </CartProvider>
    </QueryClientProvider>
  );
  return onClose;
}

test('uses cached catalog data, finds the target in a later batch and stops scanning', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  client.setQueryData(['catalog', undefined, 20, 1], makePage(1, 8));
  const product = makeProduct({ id: 'later', title: 'Producto de la tercera página' });
  const loadPage = jest.fn<ReturnType<LoadPage>, Parameters<LoadPage>>(async ({ page }) =>
    makePage(page, 8, page === 3 ? [product] : [])
  );
  await renderLink(product.id, loadPage, client);

  expect(await screen.findByText(product.title)).toBeOnTheScreen();
  expect(loadPage.mock.calls.map(([{ page }]) => page)).toEqual([2, 3, 4]);
});

test('retries a failed page before reporting a missing product and lets the user return', async () => {
  let fail = true;
  const loadPage = jest.fn<ReturnType<LoadPage>, Parameters<LoadPage>>(async ({ page }) => {
    if (page === 2 && fail) throw new CatalogError('Unavailable', false);
    return makePage(page, 2);
  });
  const onClose = await renderLink('missing', loadPage);

  expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeOnTheScreen();
  expect(screen.queryByText('Producto no encontrado')).toBeNull();
  fail = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Producto no encontrado')).toBeOnTheScreen();
  expect(loadPage.mock.calls.map(([{ page }]) => page)).toEqual([1, 2, 2]);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver al catálogo' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});
