import { StyleSheet, Text, View } from 'react-native';
import { currency } from '../shared/currency';
import { theme, ui } from '../shared/theme';

export function CartSummary({ subtotal }: { subtotal: number }) {
  return (
    <View style={[ui.row, styles.summary]}>
      <Text style={ui.white}>Subtotal</Text>
      <Text style={[ui.heading, styles.amount]} accessibilityLiveRegion="polite">
        {currency.format(subtotal)}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  summary: { backgroundColor: theme.ink, padding: 18, borderRadius: 16, flexWrap: 'wrap' },
  amount: { color: theme.accent, fontVariant: ['tabular-nums'] },
});
