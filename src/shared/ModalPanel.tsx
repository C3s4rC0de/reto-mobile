import Feather from '@expo/vector-icons/Feather';
import { useId } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme, ui } from './theme';

type ModalPanelProps = PropsWithChildren<{
  title: string;
  onClose: () => void;
  footer?: ReactNode;
}>;

export function ModalPanel({ title, onClose, footer, children }: ModalPanelProps) {
  const titleId = useId();
  const webLabel = Platform.OS === 'web' ? { 'aria-labelledby': titleId } : {};

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} {...webLabel}>
      <View style={styles.overlay}>
        <View style={styles.panel} accessibilityViewIsModal>
          <View style={[ui.row, styles.header]}>
            <Text nativeID={titleId} accessibilityRole="header" style={[ui.label, ui.fill]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={onClose}
              style={ui.control}
              hitSlop={4}
            >
              <Feather name="x" size={22} color={theme.ink} aria-hidden />
            </Pressable>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(16,43,43,0.65)',
  },
  panel: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '100%',
    backgroundColor: theme.surface,
    borderRadius: 18,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  scroll: { flexGrow: 0, flexShrink: 1, minHeight: 0 },
  content: { padding: 16, gap: 14 },
  footer: { padding: 16, borderTopWidth: 1, borderColor: theme.border },
});
