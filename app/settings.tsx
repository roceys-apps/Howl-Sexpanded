import { Bluetooth, MonitorSmartphone, ShieldAlert } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header, Screen, Slider } from '@/components/ui';
import { useApp } from '@/lib/store';
import { colors, font, radius, space, type } from '@/lib/theme';

export default function SettingsScreen() {
  const { settings, setSettings } = useApp();
  return (
    <Screen>
      <Header title="Settings" subtitle="Limits & output" />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.wrap}>
          <View style={s.panel}>
            <Text style={s.panelTitle}>Channel limits</Text>
            <Text style={s.body}>Every activity is scaled beneath these ceilings. Boosts and spikes are clamped to them too.</Text>
            <Slider label="Channel A maximum" value={settings.maxA} onChange={(v) => setSettings({ maxA: v })} color={colors.rose} />
            <Slider label="Channel B maximum" value={settings.maxB} onChange={(v) => setSettings({ maxB: v })} color={colors.amber} />
          </View>

          <View style={s.panel}>
            <Text style={s.panelTitle}>Output</Text>
            <View style={s.row}>
              <View style={s.ico}><MonitorSmartphone size={20} color={colors.success} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>On-screen scope</Text>
                <Text style={s.body}>Active. Sessions are drawn live so you can preview every pattern.</Text>
              </View>
            </View>
            <View style={s.row}>
              <View style={s.ico}><Bluetooth size={20} color={colors.textFaint} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>Coyote Bluetooth</Text>
                <Text style={s.body}>Plugs into the output hook in lib/store.tsx on an Android or Windows build with a Bluetooth module.</Text>
              </View>
            </View>
          </View>

          <View style={[s.panel, { flexDirection: 'row', gap: space.md }]}>
            <ShieldAlert size={20} color={colors.warn} />
            <Text style={[s.body, { flex: 1 }]}>Set limits low first, raise them in small steps, and stop at the first sign of discomfort.</Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.huge },
  wrap: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: space.lg },
  panel: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg, gap: space.lg },
  panelTitle: { color: colors.textFaint, fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.4, textTransform: 'uppercase' },
  body: { color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 21 },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  ico: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { color: colors.text, fontFamily: font.bold, fontSize: type.md },
});
