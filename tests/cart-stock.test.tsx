import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import CartRoute from '../src/app/cart';
import { CartInventorySync } from '../src/cart/CartInventorySync';
import { CartProvider, useCart } from '../src/cart/CartProvider';
import { CartStockNotice } from '../src/cart/CartStockNotice';
import { ProductDetails } from '../src/catalog/ProductDetails';
import { makePage, makeProduct } from './fixtures';

const product = makeProduct();
const unrelated = makeProduct({ id: 'ssd-2', sku: 'SSD-2', title: 'Otro SSD', price: 100 });
const saved = [{ product, quantity: 2 }, { product: unrelated, quantity: 1 }];
const catalogKey = ['catalog', undefined, 20, 1];

function StaleQuantityButton() {
  const { change } = useCart();
  return (
    <Pressable accessibilityRole="button" onPress={() => change({ product, delta: 1 })}>
      <Text>Incremento anterior</Text>
    </Pressable>
  );
}

async function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const storage = { read: () => saved, write: jest.fn() };
  await render(
    <QueryClientProvider client={client}>
      <CartProvider storage={storage}>
        <CartInventorySync />
        <CartStockNotice />
        <CartRoute />
        <StaleQuantityButton />
      </CartProvider>
    </QueryClientProvider>
  );

  async function respond(items: (typeof product)[], queryKey = catalogKey) {
    await act(async () => {
      await client.fetchQuery({ queryKey, queryFn: async () => makePage(1, 1, items) });
    });
  }

  return { client, storage, respond };
}

test('adjusts and persists a stock reduction, removes a sold-out line, and rejects stale taps', async () => {
  const { storage, respond } = await setup();
  expect(screen.getByText('$499.98')).toBeOnTheScreen();

  const reduced = { ...product, stock: 1 };
  await respond([reduced]);
  expect(screen.getByText('$299.99')).toBeOnTheScreen();
  expect(screen.getByRole('status')).toHaveTextContent(
    'Se ajustó la cantidad de SSD Óptico a 1 unidad por disponibilidad.'
  );
  expect(screen.getByRole('button', { name: 'Aumentar cantidad de SSD-1' })).toBeDisabled();
  expect(storage.write).toHaveBeenLastCalledWith([{ product: reduced, quantity: 1 }, saved[1]]);

  await respond([{ ...product, stock: 0 }]);
  expect(screen.getByText('$100.00')).toBeOnTheScreen();
  expect(screen.queryByText(product.title)).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent(
    'Se retiró SSD Óptico del carrito porque se agotó.'
  );
  expect(storage.write).toHaveBeenLastCalledWith([saved[1]]);

  await fireEvent.press(screen.getByRole('button', { name: 'Incremento anterior' }));
  expect(screen.queryByText(product.title)).toBeNull();
  expect(storage.write).toHaveBeenCalledTimes(2);
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar aviso de inventario' }));
  expect(screen.queryByRole('status')).toBeNull();
  await respond([{ ...product, stock: 0 }]);
  expect(screen.queryByRole('status')).toBeNull();
});

test('ignores simulations, failed requests and products absent from a response', async () => {
  const { client, storage, respond } = await setup();
  await respond([{ ...product, stock: 0 }], ['catalog', 'slow', 20, 1]);
  await respond([]);
  await act(async () => {
    await expect(
      client.fetchQuery({ queryKey: catalogKey, queryFn: () => Promise.reject(new Error('Sin red')) })
    ).rejects.toThrow('Sin red');
  });

  expect(storage.write).not.toHaveBeenCalled();
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByText('$499.98')).toBeOnTheScreen();
});

test('shows an inventory adjustment within an open product modal', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <CartProvider storage={{ read: () => saved, write: jest.fn() }}>
        <CartInventorySync />
        <ProductDetails product={product} onClose={jest.fn()} />
      </CartProvider>
    </QueryClientProvider>
  );

  await act(async () => {
    await client.fetchQuery({
      queryKey: catalogKey,
      queryFn: async () => makePage(1, 1, [{ ...product, stock: 1 }]),
    });
  });

  expect(screen.getByRole('status')).toHaveTextContent(
    'Se ajustó la cantidad de SSD Óptico a 1 unidad por disponibilidad.'
  );
});
