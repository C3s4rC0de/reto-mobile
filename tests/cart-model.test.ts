import { getItemCount, getQuantity, getSubtotal, updateCart } from '../src/cart/model';
import { makeProduct } from './fixtures';

test('bounds repeated increments and removes a line when the quantity drops to zero', () => {
  const product = makeProduct();
  let lines = updateCart([], { product, delta: 1 });
  lines = updateCart(lines, { product, delta: 1 });
  lines = updateCart(lines, { product, delta: 1 });
  expect(getQuantity(lines, product.id)).toBe(2);

  lines = updateCart(lines, { product, delta: -1 });
  expect(getQuantity(lines, product.id)).toBe(1);
  expect(updateCart(lines, { product, delta: -1 })).toEqual([]);
});

test('rejects unavailable products and uses the newest stock on an update', () => {
  const product = makeProduct({ stock: 0 });
  expect(updateCart([], { product, delta: 1 })).toEqual([]);
  const saved = [{ product: { ...product, stock: 2 }, quantity: 2 }];
  expect(updateCart(saved, { product: { ...product, stock: 1 }, delta: 1 })).toEqual([
    { product: { ...product, stock: 1 }, quantity: 1 },
  ]);
  expect(saved[0].quantity).toBe(2);
});

test('counts units and calculates the subtotal in cents', () => {
  const lines = [
    { product: makeProduct({ price: 0.1 }), quantity: 3 },
    { product: makeProduct({ id: 'ssd-2', price: 0.2 }), quantity: 1 },
  ];
  expect(getItemCount(lines)).toBe(4);
  expect(getSubtotal(lines)).toBe(0.5);
});
