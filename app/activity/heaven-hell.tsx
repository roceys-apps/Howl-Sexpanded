import { LinearGradient } from 'expo-linear-gradient';
import { Flame, Zap, VolumeX, TrendingUp } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PhaseTimeline } from '@/components/PhaseTimeline';
import { Header, Meter, PowerButton, Screen, Slider, Stepper, fmtTime } from '@/components/ui';
import { LiveScope } from '@/components/Visualizer';
import { useSession } from '@/lib/engine';
import { HeavenHellScheduler, HHState } from '@/lib/heavenHell';
import { pleasureFrame } from '@/lib/pleasure';
import { colors, font, radius, space, type } from '@/lib/theme';

const STATE_UI: Record<HHState | 'idle', { label: string; sub: string; colors: [string, string]; fg: string }> = {
  idle: { label: 'Ready', sub: 'Press start. You will never know what comes next.', colors: ['#2A1736', '#1C1121'], fg: colors.textDim },
  heaven: { label: 'Heaven', sub: 'Sink into it.', colors: ['#7A4A1C', '#3A1E36'], fg: colors.heaven },
  hell: { label: 'Hell', sub: 'Gone. Wait for it.', colors: ['#6A0F26', '#14060C'], fg: colors.hell },
  surge: { label: 'Surge', sub: 'Hold on.', colors: ['#B2275A', '#4A1030'], fg: '#FFE3EC' },
};

export default function HeavenHell() {
  const [boost, setBoost] = useState(10);
  const [spike, setSpike] = useState(20);
  const cfgRef = useRef({ boost, spike });
  cfgRef.current = { boost, spike };
  const sched = useRef(new HeavenHellScheduler(() => cfgRef.current)).current;
  const [state, setState] = useState<HHState | 'idle'>('idle');
  const stateRef = useRef<HHState | 'idle'>('idle');

  const gen = useCallback(
    (t: number) => {
      const tw = sched.step(t);
      if (tw.state !== stateRef.current) {
        stateRef.current = tw.state;
        setTimeout(() => setState(tw.state), 0);
      }
      return { ...pleasureFrame(t), gate: tw.gate, boost: tw.boost };
    },
    [sched]
  );
  const session = useSession(gen, () => sched.reset());

  useEffect(() => {
    if (!session.running) {
      stateRef.current = 'idle';
      setState('idle');
    }
  }, [session.running]);

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const ui = STATE_UI[state];
  const hot = state === 'hell';
  const lvl = Math.max(session.out.a, session.out.b);
  const events = session.running ? sched.events : [];

  return (
    <Screen>
      <Header title="Heaven / Hell" subtitle="Pleasure with twists" />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.wrap}>
          <LinearGradient colors={ui.colors} style={s.orbCard}>
            <Animated.View
              style={[
                s.orbGlow,
                {
                  borderColor: ui.fg,
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: state === 'hell' ? [0.15, 0.15] : [0.25, 0.6] }),
                  transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, state === 'surge' ? 1.25 : 1.12] }) }],
                },
              ]}
            />
            <View style={[s.orb, { borderColor: ui.fg }]}>
              {state === 'hell' ? <VolumeX size={30} color={ui.fg} /> : state === 'surge' ? <Zap size={30} color={ui.fg} /> : <Flame size={30} color={ui.fg} />}
            </View>
            <Text style={[s.stateLabel, { color: ui.fg }]}>{ui.label}</Text>
            <Text style={s.stateSub}>{ui.sub}</Text>
          </LinearGradient>

          <LiveScope history={session.history} limitA={session.limits.maxA} limitB={session.limits.maxB} hot={hot} />
          <View style={s.meters}>
            <Meter label="A" value={session.out.a} limit={session.limits.maxA} color={hot ? colors.hell : colors.rose} />
            <Meter label="B" value={session.out.b} limit={session.limits.maxB} color={colors.amber} />
          </View>

          <PhaseTimeline elapsed={session.elapsed} running={session.running} tint={colors.hell} />

          <View style={s.panel}>
            <Text style={s.panelTitle}>Twists</Text>
            <Slider label="Master level" value={session.gain} onChange={session.setGain} color={colors.hell} />
            <Stepper label="Volume boost" hint="1–3 s, then eases back to normal" value={boost} onChange={setBoost} min={0} max={25} step={5} tint={colors.hell} />
            <Stepper label="Spike" hint="A sharp, split-second jolt" value={spike} onChange={setSpike} min={0} max={40} step={5} tint={colors.hell} />
            <Text style={s.note}>Blank sections of 1–5 s arrive at random, every 5–60 s. Boosts and spikes never exceed your channel limits.</Text>
          </View>

          <View style={s.stats}>
            <Stat icon={<VolumeX size={16} color={colors.hell} />} label="Blanks" value={session.running ? sched.counts.blank : 0} />
            <Stat icon={<TrendingUp size={16} color={colors.heaven} />} label="Boosts" value={session.running ? sched.counts.boost : 0} />
            <Stat icon={<Zap size={16} color={colors.roseSoft} />} label="Spikes" value={session.running ? sched.counts.spike : 0} />
          </View>

          {events.length > 0 && (
            <View style={s.log}>
              {events.slice(0, 4).map((e) => (
                <View key={e.id} style={s.logRow}>
                  <Text style={s.logTime}>{fmtTime(e.at)}</Text>
                  <Text style={s.logText}>
                    {e.kind === 'blank' ? `Blank · ${e.dur.toFixed(1)}s` : e.kind === 'boost' ? `Boost +${e.amount} · ${e.dur.toFixed(1)}s` : `Spike +${e.amount}`}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <PowerButton running={session.running} onPress={session.toggle} tint={colors.hell} startLabel="Enter" />
          <Text style={s.foot}>Current output {Math.round(lvl)} · the Stop button ends everything instantly.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <View style={s.stat}>
      {icon}
      <Text style={s.statNum}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.huge },
  wrap: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: space.lg },
  orbCard: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, alignItems: 'center', paddingVertical: space.xxl, paddingHorizontal: space.lg, overflow: 'hidden' },
  orbGlow: { position: 'absolute', top: 24, width: 96, height: 96, borderRadius: 48, borderWidth: 2 },
  orb: { width: 96, height: 96, borderRadius: 48, borderWidth: 2, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  stateLabel: { fontFamily: font.black, fontSize: 36, letterSpacing: -1, marginTop: space.lg },
  stateSub: { color: colors.textDim, fontFamily: font.medium, fontSize: type.sm, marginTop: 2, textAlign: 'center' },
  meters: { gap: space.sm, paddingHorizontal: space.xs },
  panel: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg, gap: space.lg },
  panelTitle: { color: colors.textFaint, fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.4, textTransform: 'uppercase' },
  note: { color: colors.textFaint, fontFamily: font.regular, fontSize: type.xs, lineHeight: 18 },
  stats: { flexDirection: 'row', gap: space.md },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space.md, gap: 2 },
  statNum: { color: colors.text, fontFamily: font.black, fontSize: type.xxl, fontVariant: ['tabular-nums'] },
  statLabel: { color: colors.textFaint, fontFamily: font.medium, fontSize: type.xs },
  log: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space.md, gap: space.sm },
  logRow: { flexDirection: 'row', gap: space.md },
  logTime: { width: 40, color: colors.textFaint, fontFamily: font.semi, fontSize: type.sm, fontVariant: ['tabular-nums'] },
  logText: { color: colors.textDim, fontFamily: font.medium, fontSize: type.sm },
  foot: { color: colors.textFaint, fontFamily: font.regular, fontSize: type.xs, textAlign: 'center' },
});
