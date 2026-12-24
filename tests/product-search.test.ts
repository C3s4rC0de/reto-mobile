import { mergeProducts } from '../src/catalog/model';
import { filterProducts, getTechnicalFacets } from '../src/catalog/productSearch';
import { makePage, makeProduct } from './fixtures';

test('matches title, SKU, and technical names and values without accents or casing', () => {
  const drive = makeProduct();
  expect(filterProducts([drive], '  OPTICO ssd-1 interfaz sata  ', false, {})).toEqual([drive]);
  expect(filterProducts([drive], 'USB', false, {})).toEqual([]);
});

test('intersects search, availability, and technical filters', () => {
  const drive = makeProduct();
  const unavailable = makeProduct({ id: 'ssd-2', stock: 0 });
  const external = makeProduct({ id: 'ssd-3', attributes: [{ title: 'Interfaz', value: 'USB' }] });
  const products = [drive, unavailable, external];

  expect(filterProducts(products, 'SSD', true, { interfaz: 'sata', capacidad: '2 TB' })).toEqual([
    drive,
  ]);
  expect(filterProducts(products, '', false, {})).toEqual(products);
});

test('deduplicates facet options and sorts quantities numerically', () => {
  const items = [
    makeProduct({
      attributes: [
        { title: 'Capacidad', value: '10 TB' },
        { title: 'Interfaz', value: 'SATA' },
      ],
    }),
    makeProduct({
      attributes: [
        { title: 'Capacidad', value: '2 TB' },
        { title: 'Interfaz', value: 'SATA' },
      ],
    }),
    makeProduct({ attributes: undefined }),
  ];

  expect(getTechnicalFacets(items)).toEqual([
    { key: 'capacidad', title: 'Capacidad', values: ['2 TB', '10 TB'] },
    { key: 'interfaz', title: 'Interfaz', values: ['SATA'] },
  ]);
});

test('merges available pages once per ID and keeps the newest product data', () => {
  const drive = makeProduct();
  const other = makeProduct({ id: 'ssd-2' });
  const updated = { ...drive, stock: 1 };

  expect(
    mergeProducts([makePage(1, 3, [drive]), undefined, makePage(3, 3, [other, updated])])
  ).toEqual([updated, other]);
});
