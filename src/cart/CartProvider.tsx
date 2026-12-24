import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  PropsWithChildren,
} from 'react';
import type { Product } from '../catalog/model';
import { reconcileCart, updateCart } from './model';
import type { CartLine, CartStorage, QuantityChange, StockChange } from './model';

type InventoryItem = Pick<Product, 'id' | 'stock'>;

function readCart(storage: CartStorage) {
  try {
    return storage.read();
  } catch {
    return [];
  }
}

const Cart =
  createContext<{
    lines: CartLine[];
    change: (action: QuantityChange) => void;
    refreshInventory: (items: readonly InventoryItem[]) => void;
    stockChanges: StockChange[];
    dismissStockChanges: () => void;
    saveFailed: boolean;
  } | null>(null);

export function CartProvider({ children, storage }: PropsWithChildren<{ storage: CartStorage }>) {
  const [lines, setLines] = useState(() => readCart(storage));
  const current = useRef(lines);
  const inventory = useRef(new Map<string, number>());
  const unsaved = useRef(false);
  const [stockChanges, setStockChanges] = useState<StockChange[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);

  const showLines = useCallback((next: CartLine[]) => {
    if (next !== current.current) {
      current.current = next;
      setLines(next);
    }
  }, []);

  useEffect(
    () =>
      storage.subscribe?.(() => {
        if (!unsaved.current) showLines(readCart(storage));
      }),
    [storage, showLines]
  );

  const updateLines = useCallback(
    (update: (lines: CartLine[]) => CartLine[]) => {
      function commit() {
        const latest = storage.subscribe && !unsaved.current ? readCart(storage) : current.current;
        const next = update(latest);
        showLines(next);
        if (next === latest) return;

        try {
          storage.write(next);
          unsaved.current = false;
          setSaveFailed(false);
        } catch {
          unsaved.current = true;
          setSaveFailed(true);
        }
      }

      if (storage.runExclusive) {
        void storage.runExclusive(commit).catch(() => setSaveFailed(true));
      } else commit();
    },
    [storage, showLines]
  );

  const refreshInventory = useCallback(
    (items: readonly InventoryItem[]) => {
      updateLines((lines) => {
        const snapshot = new Map<string, number>();
        for (const { id, stock } of items) {
          if (typeof id !== 'string' || !Number.isInteger(stock) || stock < 0) continue;
          inventory.current.set(id, stock);
          snapshot.set(id, stock);
        }

        const next = reconcileCart(lines, snapshot);
        if (next.adjustments.length) {
          setStockChanges((previous) => {
            const byId = new Map(previous.map((entry) => [entry.id, entry]));
            for (const entry of next.adjustments) {
              byId.delete(entry.id);
              byId.set(entry.id, entry);
            }
            return Array.from(byId.values());
          });
        }
        return next.lines;
      });
    },
    [updateLines]
  );

  function change({ product, delta }: QuantityChange) {
    updateLines((lines) => {
      const stock = inventory.current.get(product.id) ?? product.stock;
      return updateCart(lines, { product: { ...product, stock }, delta });
    });
  }

  return (
    <Cart.Provider
      value={{
        lines,
        change,
        refreshInventory,
        stockChanges,
        dismissStockChanges: () => setStockChanges([]),
        saveFailed,
      }}
    >
      {children}
    </Cart.Provider>
  );
}

export function useCart() {
  const cart = useContext(Cart);
  if (!cart) throw new Error('CartProvider is missing');
  return cart;
}
