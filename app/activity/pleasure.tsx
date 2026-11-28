import { Sparkles } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PhaseTimeline } from '@/components/PhaseTimeline';
import { Chip, Header, Meter, PowerButton, Screen, Slider } from '@/components/ui';
import { LiveScope } from '@/components/Visualizer';
import { useSession } from '@/lib/engine';
import { pleasureFrame } from '@/lib/pleasure';
import { colors, font, radius, space, type } from '@/lib/theme';

const STYLES = [
  { key: 'gentle', label: 'Gentle', bias: 0.82 },
  { key: 'balanced', label: 'Balanced', bias: 1 },
  { key: 'intense', label: 'Intense', bias: 1.12 },
] as const;

export default function Pleasure() {
  const [styleKey, setStyleKey] = useState<(typeof STYLES)[number]['key']>('balanced');
  const bias = STYLES.find((x) => x.key === styleKey)!.bias;
  const gen = useCallback((t: number) => pleasureFrame(t, bias), [bias]);
  const session = useSession(gen);

  return (
    <Screen>
      <Header title="Slow Burn" subtitle="The most pleasurable journey" />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.wrap}>
          <LiveScope history={session.history} limitA={session.limits.maxA} limitB={session.limits.maxB} />
          <View style={s.meters}>
            <Meter label="A" value={session.out.a} limit={session.limits.maxA} color={colors.rose} />
            <Meter label="B" value={session.out.b} limit={session.limits.maxB} color={colors.amber} />
          </View>

          <PhaseTimeline elapsed={session.elapsed} running={session.running} />

          <View style={s.panel}>
            <Text style={s.panelTitle}>Feel</Text>
            <View style={s.chips}>
              {STYLES.map((x) => (
                <Chip key={x.key} label={x.label} active={styleKey === x.key} onPress={() => setStyleKey(x.key)} />
              ))}
            </View>
            <Slider label="Master level" value={session.gain} onChange={session.setGain} />
            <Text style={s.note}>Level scales the whole journey beneath your channel limits from Settings.</Text>
          </View>

          <PowerButton running={session.running} onPress={session.toggle} />

          <View style={s.why}>
            <Sparkles size={18} color={colors.amber} />
            <Text style={s.whyText}>
              Shaped by what the best-loved community patterns share: a patient warm-up, channels that move against each other, teasing swells, and a long release at the end.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.huge },
  wrap: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: space.lg },
  meters: { gap: space.sm, paddingHorizontal: space.xs },
  panel: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg, gap: space.md },
  panelTitle: { color: colors.textFaint, fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.4, textTransform: 'uppercase' },
  chips: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  note: { color: colors.textFaint, fontFamily: font.regular, fontSize: type.xs, lineHeight: 18 },
  why: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', paddingHorizontal: space.xs },
  whyText: { flex: 1, color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 21 },
});
