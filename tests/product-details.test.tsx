import { fireEvent, render, screen } from '@testing-library/react-native';
import { CartProvider } from '../src/cart/CartProvider';
import { ProductDetails } from '../src/catalog/ProductDetails';
import { ProductShareButton } from '../src/catalog/ProductShareButton';
import { makeProduct } from './fixtures';

test('renders the product data, adds to the cart, respects stock and closes', async () => {
  const product = makeProduct({ stock: 1 });
  const onClose = jest.fn();
  const write = jest.fn();
  await render(
    <CartProvider storage={{ read: () => [], write }}>
      <ProductDetails product={product} onClose={onClose} />
    </CartProvider>
  );

  for (const text of [
    'SSD Óptico',
    'SKU SSD-1',
    '$199.99',
    '$249.99',
    '−20%',
    'Calificación 4.8 · 5 valoraciones',
    'Especificaciones técnicas',
    'SATA',
  ]) {
    expect(screen.getByText(text)).toBeOnTheScreen();
  }

  await fireEvent.press(screen.getByRole('button', { name: 'Agregar SSD Óptico' }));
  expect(write).toHaveBeenLastCalledWith([{ product, quantity: 1 }]);
  expect(screen.getByRole('button', { name: 'Aumentar cantidad de SSD-1' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('button', { name: 'Disminuir cantidad de SSD-1' }));
  expect(write).toHaveBeenLastCalledWith([]);
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('shows sold-out products without an add action', async () => {
  await render(
    <CartProvider storage={{ read: () => [], write: jest.fn() }}>
      <ProductDetails product={makeProduct({ stock: 0 })} onClose={jest.fn()} />
    </CartProvider>
  );

  expect(screen.getAllByText('Agotado')).toHaveLength(2);
  expect(screen.queryByRole('button', { name: /Agregar/ })).toBeNull();
});

test('confirms copied links and offers selectable text when copying fails', async () => {
  const url = 'https://example.com/product/ssd-1';
  const onShare = jest
    .fn<Promise<'copied' | 'manual'>, []>()
    .mockResolvedValueOnce('copied')
    .mockResolvedValueOnce('manual');
  await render(<ProductShareButton url={url} onShare={onShare} />);

  await fireEvent.press(screen.getByRole('button', { name: 'Compartir enlace' }));
  expect(await screen.findByText('Enlace copiado')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Compartir enlace' }));
  expect(await screen.findByText(url)).toHaveProp('selectable', true);
  expect(screen.queryByText('Enlace copiado')).toBeNull();
});
