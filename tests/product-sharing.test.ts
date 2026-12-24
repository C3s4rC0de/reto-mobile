import { Share } from 'react-native';
import { getProductUrl, shareProduct } from '../src/adapters/productSharing';

const originalOrigin = process.env.EXPO_PUBLIC_WEB_ORIGIN;

afterEach(() => {
  jest.restoreAllMocks();
  if (originalOrigin === undefined) delete process.env.EXPO_PUBLIC_WEB_ORIGIN;
  else process.env.EXPO_PUBLIC_WEB_ORIGIN = originalOrigin;
});

test('builds an absolute product link with a single escaped ID segment', () => {
  process.env.EXPO_PUBLIC_WEB_ORIGIN = 'https://example.com';
  expect(getProductUrl('A/1#B')).toBe('https://example.com/product/A%2F1%23B');
});

test.each(['invalid-origin', 'file:///local', ''])('rejects unsupported origin %s', (origin) => {
  process.env.EXPO_PUBLIC_WEB_ORIGIN = origin;
  expect(getProductUrl('ssd-1')).toBeUndefined();
});

test('uses the native share sheet and offers a manual fallback on failure', async () => {
  const url = 'https://example.com/product/ssd-1';
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValueOnce({ action: Share.sharedAction, activityType: undefined })
    .mockRejectedValueOnce(new Error('Share failed'));

  await expect(shareProduct('SSD Óptico', url)).resolves.toBe('done');
  expect(share).toHaveBeenCalledWith({ title: 'SSD Óptico', message: 'SSD Óptico\n' + url });
  await expect(shareProduct('SSD Óptico', url)).resolves.toBe('manual');
});
