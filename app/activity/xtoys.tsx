import * as WebBrowser from 'expo-web-browser';
import { Activity, AudioLines, Download, ExternalLink, Heart, Repeat, Search, Trash2, Waves } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip, Header, Meter, PowerButton, Screen, Slider, fmtTime } from '@/components/ui';
import { LiveScope, Sparkline } from '@/components/Visualizer';
import { CATALOG, CatalogItem, Kind, itemFromActions } from '@/lib/catalog';
import { useSession } from '@/lib/engine';
import { parseFunscript } from '@/lib/funscript';
import { useApp } from '@/lib/store';
import { colors, font, radius, space, type } from '@/lib/theme';

const TABS: { key: Kind; label: string; Icon: typeof Waves }[] = [
  { key: 'pattern', label: 'Patterns', Icon: Waves },
  { key: 'audio', label: 'Audio', Icon: AudioLines },
  { key: 'funscript', label: 'Funscripts', Icon: Activity },
];
const SPEEDS = [0.5, 1, 1.5, 2];
const INTENSITY = ['Gentle', 'Moderate', 'Intense'];

export default function XToys() {
  const { favorites, toggleFavorite, imported, addImported, removeImported } = useApp();
  const [tab, setTab] = useState<Kind>('pattern');
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const [url, setUrl] = useState('');
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const all = useMemo(
    () => [...imported.map((i) => itemFromActions(i.id, i.title, i.actions)), ...CATALOG],
    [imported]
  );
  const selected = all.find((i) => i.id === selectedId) ?? null;

  const gen = (t: number) => {
    if (!selected) return { a: 0, b: 0 };
    const d = selected.durationSec;
    const tt = t * speed;
    if (!loop && tt >= d) return { a: 0, b: 0 };
    return selected.sample(tt % d);
  };
  const session = useSession(gen);

  useEffect(() => {
    if (session.running && selected && !loop && session.elapsed * speed >= selected.durationSec) session.stop();
  }, [session.elapsed]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (item: CatalogItem) => {
    if (session.running) session.stop();
    setSelectedId(item.id);
    setLoop(item.loop);
  };

  const list = all.filter((i) => {
    if (i.kind !== tab) return false;
    if (favOnly && !favorites.includes(i.id)) return false;
    const q = query.trim().toLowerCase();
    return !q || [i.title, i.author, ...i.tags].join(' ').toLowerCase().includes(q);
  });

  const importScript = async () => {
    const link = url.trim();
    if (!/^https?:\/\//i.test(link)) {
      setImportMsg({ ok: false, text: 'Paste a full link that starts with https://' });
      return;
    }
    setBusy(true);
    setImportMsg(null);
    try {
      const res = await fetch(link);
      if (!res.ok) throw new Error(`The server answered ${res.status}.`);
      const actions = parseFunscript(await res.json());
      const name = decodeURIComponent(link.split('?')[0].split('/').pop() || 'Imported script').replace(/\.funscript$|\.json$/i, '');
      const id = `imp-${Date.now()}`;
      addImported({ id, title: name || 'Imported script', actions });
      setTab('funscript');
      setUrl('');
      setSelectedId(id);
      setLoop(false);
      setImportMsg({ ok: true, text: `Added “${name}” (${actions.length} actions).` });
    } catch (e: any) {
      setImportMsg({ ok: false, text: e?.message?.includes('Network') || e?.name === 'TypeError' ? 'Could not download that link. It may block browser requests.' : e?.message ?? 'Import failed.' });
    } finally {
      setBusy(false);
    }
  };

  const pos = selected ? (loop ? (session.elapsed * speed) % selected.durationSec : Math.min(selected.durationSec, session.elapsed * speed)) : 0;

  return (
    <Screen>
      <Header title="XToys.app Scripts" subtitle="Patterns · Audio · Funscripts" />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={s.wrap}>
          <View style={s.banner}>
            <View style={{ flex: 1 }}>
              <Text style={s.bannerTitle}>Starter library</Text>
              <Text style={s.bannerBody}>Bundled picks to play right away. Find more on the XToys repository and bring funscripts in by link.</Text>
            </View>
            <Pressable style={s.ghost} onPress={() => WebBrowser.openBrowserAsync('https://xtoys.app')}>
              <ExternalLink size={16} color={colors.roseSoft} />
              <Text style={s.ghostText}>Open XToys</Text>
            </Pressable>
          </View>

          <View style={s.tabs}>
            {TABS.map(({ key, label, Icon }) => (
              <Pressable key={key} onPress={() => setTab(key)} style={[s.tab, tab === key && s.tabActive]}>
                <Icon size={16} color={tab === key ? colors.onRose : colors.textDim} />
                <Text style={[s.tabText, tab === key && { color: colors.onRose }]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={s.searchRow}>
            <View style={s.search}>
              <Search size={18} color={colors.textFaint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by name, tag or author"
                placeholderTextColor={colors.textFaint}
                style={s.input}
              />
            </View>
            <Chip label="Favorites" active={favOnly} onPress={() => setFavOnly((v) => !v)} icon={<Heart size={14} color={favOnly ? colors.onRose : colors.textDim} />} />
          </View>

          {tab === 'funscript' && (
            <View style={s.importBox}>
              <Text style={s.importTitle}>Import a funscript</Text>
              <View style={s.searchRow}>
                <TextInput
                  value={url}
                  onChangeText={setUrl}
                  placeholder="https://…/script.funscript"
                  placeholderTextColor={colors.textFaint}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[s.input, s.urlInput]}
                />
                <Pressable onPress={importScript} disabled={busy} style={[s.importBtn, busy && { opacity: 0.6 }]}>
                  <Download size={16} color={colors.onRose} />
                  <Text style={s.importBtnText}>{busy ? 'Loading' : 'Import'}</Text>
                </Pressable>
              </View>
              {importMsg && <Text style={[s.msg, { color: importMsg.ok ? colors.success : colors.danger }]}>{importMsg.text}</Text>}
            </View>
          )}

          <View style={{ gap: space.md }}>
            {list.length === 0 && (
              <View style={s.empty}>
                <Text style={s.emptyTitle}>{favOnly ? 'No favorites here yet' : 'Nothing matches'}</Text>
                <Text style={s.emptyBody}>{favOnly ? 'Tap the heart on any item to keep it close.' : 'Try a different search.'}</Text>
              </View>
            )}
            {list.map((item) => {
              const active = item.id === selectedId;
              const fav = favorites.includes(item.id);
              const isImported = item.id.startsWith('imp-');
              return (
                <Pressable key={item.id} onPress={() => pick(item)} style={({ pressed }) => [s.item, active && s.itemActive, pressed && { opacity: 0.9 }]}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.itemTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={s.itemDesc} numberOfLines={2}>{item.description}</Text>
                    <View style={s.metaRow}>
                      <Text style={s.meta}>{fmtTime(item.durationSec)}</Text>
                      <View style={s.dots}>
                        {[1, 2, 3].map((n) => (
                          <View key={n} style={[s.dot, n <= item.intensity && { backgroundColor: colors.rose }]} />
                        ))}
                      </View>
                      <Text style={s.meta}>{INTENSITY[item.intensity - 1]}</Text>
                    </View>
                  </View>
                  <View style={s.itemSide}>
                    <Sparkline item={item} color={active ? colors.roseSoft : colors.textFaint} />
                    <View style={s.itemActions}>
                      {isImported && (
                        <Pressable hitSlop={8} onPress={() => { if (selectedId === item.id) { session.stop(); setSelectedId(null); } removeImported(item.id); }}>
                          <Trash2 size={18} color={colors.textFaint} />
                        </Pressable>
                      )}
                      <Pressable hitSlop={8} onPress={() => toggleFavorite(item.id)} accessibilityLabel="Favorite">
                        <Heart size={20} color={fav ? colors.rose : colors.textFaint} fill={fav ? colors.rose : 'transparent'} />
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={s.dock}>
        <View style={s.dockInner}>
          {selected ? (
            <>
              <View style={s.dockTop}>
                <View style={{ flex: 1 }}>
                  <Text style={s.dockTitle} numberOfLines={1}>{selected.title}</Text>
                  <Text style={s.dockSub}>{fmtTime(pos)} / {fmtTime(selected.durationSec)}</Text>
                </View>
                <Pressable onPress={() => setLoop((v) => !v)} style={[s.loopBtn, loop && { backgroundColor: colors.roseTint, borderColor: colors.rose }]} accessibilityLabel="Loop">
                  <Repeat size={16} color={loop ? colors.rose : colors.textFaint} />
                </Pressable>
              </View>
              {session.running && (
                <>
                  <LiveScope history={session.history} limitA={session.limits.maxA} limitB={session.limits.maxB} height={72} />
                  <Meter label="A" value={session.out.a} limit={session.limits.maxA} color={colors.rose} />
                  <Meter label="B" value={session.out.b} limit={session.limits.maxB} color={colors.amber} />
                </>
              )}
              <View style={s.dockRow}>
                <View style={{ flex: 1 }}>
                  <Slider label="Level" value={session.gain} onChange={session.setGain} />
                </View>
              </View>
              <View style={s.dockRow}>
                {SPEEDS.map((v) => (
                  <Chip key={v} label={`${v}×`} active={speed === v} onPress={() => setSpeed(v)} />
                ))}
              </View>
              <PowerButton running={session.running} onPress={session.toggle} startLabel="Play" />
            </>
          ) : (
            <Text style={s.dockHint}>Pick a pattern, audio track or funscript to get started.</Text>
          )}
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.xl },
  wrap: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: space.lg },
  banner: { flexDirection: 'row', gap: space.md, alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg },
  bannerTitle: { color: colors.text, fontFamily: font.bold, fontSize: type.md },
  bannerBody: { color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 20, marginTop: 2 },
  ghost: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, height: 40, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.roseSoft + '66' },
  ghostText: { color: colors.roseSoft, fontFamily: font.semi, fontSize: type.sm },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4, borderWidth: 1, borderColor: colors.line },
  tab: { flex: 1, height: 42, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  tabActive: { backgroundColor: colors.rose },
  tabText: { color: colors.textDim, fontFamily: font.bold, fontSize: type.sm },
  searchRow: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 44, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  input: { flex: 1, color: colors.text, fontFamily: font.medium, fontSize: type.sm, height: 44, outlineStyle: 'none' as any },
  urlInput: { backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: space.md, borderWidth: 1, borderColor: colors.line },
  importBox: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg, gap: space.md },
  importTitle: { color: colors.text, fontFamily: font.bold, fontSize: type.md },
  importBtn: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.rose },
  importBtnText: { color: colors.onRose, fontFamily: font.bold, fontSize: type.sm },
  msg: { fontFamily: font.medium, fontSize: type.sm },
  empty: { alignItems: 'center', padding: space.xl, gap: 4 },
  emptyTitle: { color: colors.text, fontFamily: font.bold, fontSize: type.md },
  emptyBody: { color: colors.textFaint, fontFamily: font.regular, fontSize: type.sm },
  item: { flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  itemActive: { borderColor: colors.rose, backgroundColor: colors.roseTint },
  itemTitle: { color: colors.text, fontFamily: font.bold, fontSize: type.md },
  itemDesc: { color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: 4 },
  meta: { color: colors.textFaint, fontFamily: font.semi, fontSize: type.xs },
  dots: { flexDirection: 'row', gap: 3 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  itemSide: { alignItems: 'flex-end', justifyContent: 'space-between' },
  itemActions: { flexDirection: 'row', gap: space.lg, alignItems: 'center' },
  dock: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, paddingBottom: space.md },
  dockInner: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: space.lg, gap: space.md },
  dockTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dockTitle: { color: colors.text, fontFamily: font.black, fontSize: type.lg },
  dockSub: { color: colors.textFaint, fontFamily: font.semi, fontSize: type.sm, fontVariant: ['tabular-nums'] },
  dockRow: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  dockHint: { color: colors.textDim, fontFamily: font.medium, fontSize: type.sm, textAlign: 'center', paddingVertical: space.sm },
  loopBtn: { width: 40, height: 40, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
});
