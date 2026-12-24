import type { Product } from '../catalog/model';

export type CartLine = { product: Product; quantity: number };
export type QuantityChange = { product: Product; delta: 1 | -1 };
export type StockChange = { id: string; title: string; quantity: number };
export interface CartStorage {
  read(): CartLine[];
  write(lines: CartLine[]): void;
  subscribe?(onChange: () => void): () => void;
  runExclusive?(update: () => void): Promise<void>;
}

export function getQuantity(lines: CartLine[], id: string) {
  return lines.find((line) => line.product.id === id)?.quantity ?? 0;
}

export function getItemCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function getSubtotal(lines: CartLine[]) {
  const cents = lines.reduce(
    (sum, { product, quantity }) => sum + Math.round(product.price * 100) * quantity,
    0
  );
  return cents / 100;
}

export function updateCart(lines: CartLine[], { product, delta }: QuantityChange): CartLine[] {
  const previous = lines.find((line) => line.product.id === product.id);
  const quantity = Math.min(product.stock, (previous?.quantity ?? 0) + delta);
  if (quantity <= 0) return previous ? lines.filter((line) => line !== previous) : lines;
  if (!previous) return [...lines, { product, quantity }];
  return lines.map((line) => (line === previous ? { product, quantity } : line));
}

export function reconcileCart(lines: CartLine[], stockById: ReadonlyMap<string, number>) {
  const adjustments: StockChange[] = [];
  const updated = lines.flatMap((line) => {
    const { product, quantity } = line;
    const stock = stockById.get(product.id);
    if (stock === undefined || stock === product.stock) return [line];

    const nextQuantity = Math.min(quantity, stock);
    if (nextQuantity < quantity) {
      adjustments.push({ id: product.id, title: product.title, quantity: nextQuantity });
    }
    return nextQuantity > 0 ? [{ product: { ...product, stock }, quantity: nextQuantity }] : [];
  });

  const changed =
    updated.length !== lines.length || updated.some((line, index) => line !== lines[index]);
  return { lines: changed ? updated : lines, adjustments };
}
