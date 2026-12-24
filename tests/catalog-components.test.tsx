import { fireEvent, render, screen } from '@testing-library/react-native';
import { CatalogFilters } from '../src/catalog/CatalogFilters';
import { CatalogSearch } from '../src/catalog/CatalogSearch';
import { CatalogStatus } from '../src/catalog/CatalogStatus';

test('forwards search input, clear, and filter actions', async () => {
  const onChange = jest.fn();
  const onOpenFilters = jest.fn();
  await render(
    <CatalogSearch value="SSD" filterCount={1} onChange={onChange} onOpenFilters={onOpenFilters} />
  );

  await fireEvent.changeText(screen.getByLabelText('Buscar productos'), 'SATA');
  await fireEvent.press(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Filtros (1)' }));

  expect(onChange.mock.calls).toEqual([['SATA'], ['']]);
  expect(onOpenFilters).toHaveBeenCalledTimes(1);
});

test('reads selected filters and forwards selection, removal, and reset', async () => {
  const onSelect = jest.fn();
  const onToggleStock = jest.fn();
  const onReset = jest.fn();
  const onClose = jest.fn();
  await render(
    <CatalogFilters
      facets={[{ key: 'interfaz', title: 'Interfaz', values: ['SATA', 'USB'] }]}
      filters={{ interfaz: 'SATA' }}
      inStock
      loading={false}
      paused={false}
      onSelect={onSelect}
      onToggleStock={onToggleStock}
      onReset={onReset}
      onClose={onClose}
    />
  );

  await fireEvent.press(screen.getByRole('checkbox', { name: 'En stock', checked: true }));
  await fireEvent.press(screen.getByRole('button', { name: /Interfaz/ }));
  expect(screen.getByRole('checkbox', { name: 'SATA', checked: true })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'USB' }));
  await fireEvent.press(screen.getByRole('button', { name: /Interfaz/ }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Cualquier valor' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Restablecer' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Ver resultados' }));

  expect(onToggleStock).toHaveBeenCalledTimes(1);
  expect(onSelect.mock.calls).toEqual([
    ['interfaz', 'USB'],
    ['interfaz', undefined],
  ]);
  expect(onReset).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('prioritizes connection and retry over an empty result', async () => {
  const retry = jest.fn();
  const { rerender } = await render(
    <CatalogStatus paused loading retry={retry} emptyMessage="Sin resultados" />
  );
  expect(screen.getByText('Sin conexión')).toBeOnTheScreen();
  expect(screen.queryByText('Sin resultados')).toBeNull();

  await rerender(
    <CatalogStatus paused={false} loading retry={retry} emptyMessage="Sin resultados" />
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(retry).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Sin resultados')).toBeNull();

  await rerender(<CatalogStatus paused={false} loading emptyMessage="Sin resultados" />);
  expect(screen.getByLabelText('Cargando productos')).toBeOnTheScreen();
  await rerender(<CatalogStatus paused={false} loading={false} emptyMessage="Sin resultados" />);
  expect(screen.getByText('Sin resultados')).toBeOnTheScreen();
});
