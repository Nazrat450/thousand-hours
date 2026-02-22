import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEBUG_MENU_ENABLED } from '../config/debug';

const DEBUG_MODE_KEY = '@thousand_hours/debug_mode';

export function useSettings() {
  const [debugMode, setDebugModeState] = useState(false);

  useEffect(() => {
    if (!DEBUG_MENU_ENABLED) return;
    AsyncStorage.getItem(DEBUG_MODE_KEY).then((v) => {
      setDebugModeState(v === 'true');
    });
  }, []);

  const setDebugMode = useCallback(async (value: boolean) => {
    if (!DEBUG_MENU_ENABLED) return;
    await AsyncStorage.setItem(DEBUG_MODE_KEY, value ? 'true' : 'false');
    setDebugModeState(value);
  }, []);

  return {
    debugMode: DEBUG_MENU_ENABLED ? debugMode : false,
    setDebugMode: DEBUG_MENU_ENABLED ? setDebugMode : async () => {},
  };
}
