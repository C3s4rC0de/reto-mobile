import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { theme, ui } from '../shared/theme';

type SearchProps = {
  value: string;
  filterCount: number;
  onChange: (value: string) => void;
  onOpenFilters: () => void;
};

export function CatalogSearch({ value, filterCount, onChange, onOpenFilters }: SearchProps) {
  return (
    <View style={[ui.row, styles.toolbar]}>
      <View style={styles.search}>
        <Feather name="search" size={18} color={theme.muted} aria-hidden />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          accessibilityLabel="Buscar productos"
          placeholder="Buscar productos"
          placeholderTextColor={theme.muted}
          autoCorrect={false}
          returnKeyType="search"
        />
        {value.length > 0 && (
          <Pressable
            style={ui.control}
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
            onPress={() => onChange('')}
          >
            <Feather name="x" size={18} color={theme.ink} aria-hidden />
          </Pressable>
        )}
      </View>
      <Pressable accessibilityRole="button" style={ui.button} onPress={onOpenFilters}>
        <Feather name="sliders" size={16} color={theme.surface} aria-hidden />
        <Text style={ui.white}>Filtros{filterCount > 0 ? ` (${filterCount})` : ''}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { marginBottom: 12 },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingLeft: 10,
    backgroundColor: theme.surface,
  },
  input: { flex: 1, minWidth: 0, minHeight: 44, paddingRight: 8, fontSize: 16, color: theme.ink },
});
