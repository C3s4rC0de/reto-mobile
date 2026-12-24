import { focusManager, onlineManager } from '@tanstack/react-query';
import { addNetworkStateListener } from 'expo-network';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

export function useQueryLifecycle() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const focus = AppState.addEventListener('change', (state) =>
      focusManager.setFocused(state === 'active')
    );
    const network = addNetworkStateListener((state) =>
      onlineManager.setOnline(state.isConnected !== false)
    );
    return () => {
      focus.remove();
      network.remove();
    };
  }, []);
}
