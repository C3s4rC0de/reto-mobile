import 'expo-sqlite/localStorage/install';
import { Platform } from 'react-native';
import type { CartStorage } from '../cart/model';

const storageKey = 'cart.v1';

export const cartStorage: CartStorage = {
  read() {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (line) =>
        typeof line?.product?.id === 'string' &&
        Number.isFinite(line.product.price) &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0 &&
        line.quantity <= line.product.stock
    );
  },
  write(lines) {
    localStorage.setItem(storageKey, JSON.stringify(lines));
  },
};

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  cartStorage.subscribe = (onChange) => {
    function storageChanged(event: StorageEvent) {
      if (
        event.storageArea === window.localStorage &&
        (event.key === storageKey || event.key === null)
      ) {
        onChange();
      }
    }
    window.addEventListener('storage', storageChanged);
    return () => window.removeEventListener('storage', storageChanged);
  };

  if (window.navigator.locks) {
    cartStorage.runExclusive = (update) => window.navigator.locks.request(storageKey, update);
  }
}
