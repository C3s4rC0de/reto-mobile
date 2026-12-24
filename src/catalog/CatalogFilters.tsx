import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ModalPanel } from '../shared/ModalPanel';
import { theme, ui } from '../shared/theme';
import { CatalogStatus } from './CatalogStatus';
import type { getTechnicalFacets, TechnicalFilters } from './productSearch';

type FilterProps = {
  facets: ReturnType<typeof getTechnicalFacets>;
  filters: TechnicalFilters;
  inStock: boolean;
  loading: boolean;
  paused: boolean;
  retry?: () => void;
  onSelect: (key: string, value?: string) => void;
  onToggleStock: () => void;
  onReset: () => void;
  onClose: () => void;
};

export function CatalogFilters({
  facets,
  filters,
  inStock,
  loading,
  paused,
  retry,
  onSelect,
  onToggleStock,
  onReset,
  onClose,
}: FilterProps) {
  const [activeKey, setActiveKey] = useState<string>();
  const facet = facets.find(({ key }) => key === activeKey);

  return (
    <ModalPanel
      title={facet?.title ?? 'Filtros'}
      onClose={onClose}
      footer={
        <View style={ui.row}>
          <Pressable accessibilityRole="button" style={styles.option} onPress={onReset}>
            <Text style={ui.label}>Restablecer</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={ui.button} onPress={onClose}>
            <Text style={ui.white}>Ver resultados</Text>
          </Pressable>
        </View>
      }
    >
      {facet ? (
        <>
          <Pressable
            accessibilityRole="button"
            style={styles.option}
            onPress={() => setActiveKey(undefined)}
          >
            <Text style={ui.label}>Volver a filtros</Text>
          </Pressable>
          {[undefined, ...facet.values].map((value) => {
            const selected = filters[facet.key] === value;
            return (
              <FilterOption
                key={value ?? ''}
                label={value ?? 'Cualquier valor'}
                selected={selected}
                onPress={() => {
                  onSelect(facet.key, value);
                  setActiveKey(undefined);
                }}
              />
            );
          })}
        </>
      ) : (
        <>
          <FilterOption label="En stock" selected={inStock} onPress={onToggleStock} />
          <CatalogStatus loading={loading} paused={paused} retry={retry} />
          {facets.map(({ key, title }) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              style={[ui.row, styles.option]}
              onPress={() => setActiveKey(key)}
            >
              <View style={ui.fill}>
                <Text style={ui.label}>{title}</Text>
                {filters[key] && <Text style={ui.muted}>{filters[key]}</Text>}
              </View>
              <Feather name="chevron-right" size={18} color={theme.primary} aria-hidden />
            </Pressable>
          ))}
        </>
      )}
    </ModalPanel>
  );
}

function FilterOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      style={[ui.row, styles.option, selected && styles.selected]}
      onPress={onPress}
    >
      <Text style={[ui.label, ui.fill]}>{label}</Text>
      {selected && <Feather name="check" size={18} color={theme.primary} aria-hidden />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: theme.background,
  },
  selected: { backgroundColor: theme.soft },
});
