import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { FsAction } from './funscript';

export type Settings = { maxA: number; maxB: number };
export type ImportedScript = { id: string; title: string; actions: FsAction[] };

type Ctx = {
  ready: boolean;
  settings: Settings;
  setSettings: (s: Partial<Settings>) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  imported: ImportedScript[];
  addImported: (s: ImportedScript) => void;
  removeImported: (id: string) => void;
  /** Push a frame (0-100 per channel) to the output device. */
  sendOutput: (a: number, b: number) => void;
};

const KEY = 'howl-xtoys-fork:v1';
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettingsState] = useState<Settings>({ maxA: 50, maxB: 50 });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [imported, setImported] = useState<ImportedScript[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const d = JSON.parse(raw);
          if (d.settings) setSettingsState({ maxA: 50, maxB: 50, ...d.settings });
          if (Array.isArray(d.favorites)) setFavorites(d.favorites);
          if (Array.isArray(d.imported)) setImported(d.imported);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ settings, favorites, imported })).catch(() => {});
  }, [ready, settings, favorites, imported]);

  const setSettings = useCallback((s: Partial<Settings>) => setSettingsState((p) => ({ ...p, ...s })), []);
  const toggleFavorite = useCallback(
    (id: string) => setFavorites((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
    []
  );
  const addImported = useCallback((s: ImportedScript) => setImported((p) => [s, ...p.filter((x) => x.id !== s.id)]), []);
  const removeImported = useCallback((id: string) => setImported((p) => p.filter((x) => x.id !== id)), []);

  // Output hook point: the on-screen scope is the built-in "device". A Bluetooth
  // driver for the Coyote can be plugged in here (native build) without touching activities.
  const lastOut = useRef({ a: 0, b: 0 });
  const sendOutput = useCallback((a: number, b: number) => {
    lastOut.current = { a, b };
  }, []);

  const value = useMemo(
    () => ({ ready, settings, setSettings, favorites, toggleFavorite, imported, addImported, removeImported, sendOutput }),
    [ready, settings, setSettings, favorites, toggleFavorite, imported, addImported, removeImported, sendOutput]
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
}
