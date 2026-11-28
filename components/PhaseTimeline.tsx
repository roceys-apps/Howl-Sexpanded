import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CYCLE, PHASES, phaseAt } from '@/lib/pleasure';
import { colors, font, radius, space, type } from '@/lib/theme';
import { fmtTime } from './ui';

export function PhaseTimeline({ elapsed, running, tint = colors.rose }: { elapsed: number; running: boolean; tint?: string }) {
  const cur = phaseAt(elapsed);
  return (
    <View style={s.card}>
      <View style={s.topRow}>
        <Text style={s.kicker}>{running ? `ROUND ${cur.cycle + 1}` : 'THE JOURNEY'}</Text>
        <Text style={s.time}>{fmtTime(elapsed)}</Text>
      </View>
      <Text style={s.name}>{running ? cur.phase.name : 'Slow Burn'}</Text>
      <Text style={s.blurb}>{running ? cur.phase.blurb : 'Six phases from warm-up to afterglow. Loops about every 7½ minutes.'}</Text>
      <View style={s.bar}>
        {PHASES.map((ph, i) => {
          const active = running && i === cur.index;
          const done = running && i < cur.index;
          return (
            <View key={ph.name} style={{ flex: ph.dur / CYCLE }}>
              <View style={[s.seg, { backgroundColor: colors.surfaceHi }]}>
                <View
                  style={[
                    s.segFill,
                    { backgroundColor: tint, width: done ? '100%' : active ? `${cur.p * 100}%` : '0%', opacity: done ? 0.55 : 1 },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View style={s.labels}>
        {PHASES.map((ph, i) => (
          <Text
            key={ph.name}
            numberOfLines={1}
            style={[s.label, { flex: ph.dur / CYCLE }, running && i === cur.index && { color: colors.text, fontFamily: font.bold }]}
          >
            {ph.name.split(' ')[0]}
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg, gap: 4 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  kicker: { color: colors.textFaint, fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.4 },
  time: { color: colors.textDim, fontFamily: font.bold, fontSize: type.sm, fontVariant: ['tabular-nums'] },
  name: { color: colors.text, fontFamily: font.black, fontSize: type.xxl, letterSpacing: -0.3, marginTop: 2 },
  blurb: { color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 21, marginBottom: space.md },
  bar: { flexDirection: 'row', gap: 4 },
  seg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  segFill: { height: 6, borderRadius: 3 },
  labels: { flexDirection: 'row', gap: 4, marginTop: 6 },
  label: { color: colors.textFaint, fontFamily: font.medium, fontSize: 10 },
});
