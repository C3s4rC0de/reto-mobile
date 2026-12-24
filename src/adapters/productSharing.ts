import { Platform, Share } from 'react-native';

export function getProductUrl(id: string) {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : process.env.EXPO_PUBLIC_WEB_ORIGIN;

  if (!origin) return undefined;

  try {
    const url = new URL('/product/' + encodeURIComponent(id), origin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export async function shareProduct(title: string, url: string) {
  if (Platform.OS !== 'web') {
    try {
      await Share.share({ title, message: title + '\n' + url });
      return 'done';
    } catch {
      return 'manual';
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return 'done';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'done';
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}
