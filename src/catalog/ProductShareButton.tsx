import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme, ui } from '../shared/theme';

type ShareResult = 'done' | 'copied' | 'manual';
type ProductShareProps = { url: string; onShare: () => Promise<ShareResult> };

export function ProductShareButton({ url, onShare }: ProductShareProps) {
  const [result, setResult] = useState<ShareResult>('done');

  return (
    <View style={styles.share}>
      <Pressable
        accessibilityRole="button"
        style={[ui.row, styles.button]}
        onPress={async () => setResult(await onShare())}
      >
        <Feather name="share-2" size={18} color={theme.primary} aria-hidden />
        <Text style={ui.label}>Compartir enlace</Text>
      </Pressable>
      {result === 'copied' && (
        <Text accessibilityLiveRegion="polite" style={ui.muted}>
          Enlace copiado
        </Text>
      )}
      {result === 'manual' && (
        <View>
          <Text accessibilityLiveRegion="polite" style={ui.muted}>
            Selecciona el enlace para copiarlo
          </Text>
          <Text selectable style={ui.label}>
            {url}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  share: { gap: 8 },
  button: {
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: theme.soft,
  },
});
