import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import CartRoute from '../src/app/cart';
import { CartProvider } from '../src/cart/CartProvider';
import { CatalogScreen } from '../src/catalog/CatalogScreen';
import type { CartLine } from '../src/cart/model';
import type { LoadPage } from '../src/catalog/model';
import { makePage, makeProduct } from './fixtures';

test('keeps the card, modal, cart count and subtotal in sync across screens', async () => {
  const product = makeProduct();
  const loadPage: LoadPage = async () => makePage(1, 1, [product]);
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const storage = { read: () => [], write: jest.fn() };

  await renderRouter({
    _layout: () => (
      <QueryClientProvider client={client}>
        <CartProvider storage={storage}>
          <Slot />
        </CartProvider>
      </QueryClientProvider>
    ),
    index: () => <CatalogScreen loadPage={loadPage} />,
    cart: CartRoute,
  });

  await fireEvent.press(await screen.findByRole('button', { name: 'Ver detalle de SSD Óptico' }));
  expect(screen.getByRole('header', { name: 'Detalle del producto' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Agregar SSD Óptico' }));
  expect(screen.getByRole('button', { name: 'Aumentar cantidad de SSD-1' })).toBeEnabled();
  await fireEvent.press(screen.getByText('Carrito (1)'));
  expect(await screen.findByText('Subtotal')).toBeOnTheScreen();
  expect(screen.getByText('$199.99')).toBeOnTheScreen();
  expect(screen.getByText('$199.99 por unidad')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Disminuir cantidad de SSD-1' }));
  expect(screen.getByText('Tu carrito está vacío')).toBeOnTheScreen();
  expect(screen.getByText('$0.00')).toBeOnTheScreen();
  expect(storage.write.mock.calls).toEqual([[[{ product, quantity: 1 }]], [[]]]);
  await fireEvent.press(screen.getByRole('button', { name: 'Catálogo' }));
  expect(await screen.findByText('Carrito (0)')).toBeOnTheScreen();
});

test('restores stored quantities and reports a failed save without losing the visible edit', async () => {
  const saved: CartLine[] = [{ product: makeProduct(), quantity: 1 }];
  const write = jest.fn().mockImplementationOnce(() => {
    throw new Error('Storage failed');
  });

  await renderRouter({
    _layout: () => (
      <CartProvider storage={{ read: () => saved, write }}>
        <Slot />
      </CartProvider>
    ),
    index: CartRoute,
  });

  expect(screen.getByText('$199.99')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Aumentar cantidad de SSD-1' }));
  expect(screen.getByText('$399.98')).toBeOnTheScreen();
  expect(screen.getByRole('alert')).toHaveTextContent(
    'No se pudo guardar el carrito en este dispositivo.'
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Disminuir cantidad de SSD-1' }));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(write).toHaveBeenLastCalledWith(saved);
});

test('applies edits to the latest shared cart even before the storage event arrives', async () => {
  const other = makeProduct({ id: 'ssd-2', sku: 'SSD-2', title: 'Otro SSD', price: 100 });
  const original = makeProduct();
  let saved: CartLine[] = [{ product: original, quantity: 1 }];
  let notify: (() => void) | undefined;
  const storage = {
    read: () => saved,
    write: (lines: CartLine[]) => {
      saved = lines;
    },
    subscribe: (onChange: () => void) => {
      notify = onChange;
      return () => {
        notify = undefined;
      };
    },
  };

  await renderRouter({
    _layout: () => (
      <CartProvider storage={storage}>
        <Slot />
      </CartProvider>
    ),
    index: CartRoute,
  });

  saved = [...saved, { product: other, quantity: 1 }];
  await fireEvent.press(screen.getByRole('button', { name: 'Aumentar cantidad de SSD-1' }));
  expect(saved.map(({ product, quantity }) => [product.id, quantity])).toEqual([
    ['ssd-1', 2],
    ['ssd-2', 1],
  ]);
  expect(screen.getByText('$499.98')).toBeOnTheScreen();

  saved = saved.slice(1);
  await act(async () => notify?.());
  expect(screen.queryByText(original.title)).toBeNull();
  expect(screen.getByText('$100.00')).toBeOnTheScreen();
});
