import { ActivityIndicator, Pressable, Text } from 'react-native';
import { theme, ui } from '../shared/theme';

type StatusProps = {
  paused: boolean;
  loading: boolean;
  loadingLabel?: string;
  emptyMessage?: string;
  errorMessage?: string;
  retry?: () => void;
};

export function CatalogStatus({
  paused,
  loading,
  loadingLabel = 'Cargando productos',
  emptyMessage,
  errorMessage = 'No se pudieron cargar los productos',
  retry,
}: StatusProps) {
  if (paused) return <Text style={ui.label}>Sin conexión</Text>;
  if (retry)
    return (
      <>
        <Text style={ui.label} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [ui.button, pressed && ui.buttonPressed]}
          onPress={retry}
        >
          <Text style={ui.white}>Reintentar</Text>
        </Pressable>
      </>
    );
  if (loading) return <ActivityIndicator accessibilityLabel={loadingLabel} color={theme.primary} />;
  if (emptyMessage) return <Text style={ui.label}>{emptyMessage}</Text>;
  return null;
}
