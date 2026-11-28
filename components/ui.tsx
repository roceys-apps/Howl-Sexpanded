import { useRouter } from 'expo-router';
import { ChevronLeft, Square, Play } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, space, type } from '@/lib/theme';

export const fmtTime = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }, style]}>{children}</View>
  );
}

export function Header({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const router = useRouter();
  return (
    <View style={s.header}>
      <Pressable
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
      >
        <ChevronLeft size={22} color={colors.text} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={s.headerTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={s.headerSub} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Chip({
  label, active, onPress, icon, tint = colors.rose,
}: { label: string; active?: boolean; onPress?: () => void; icon?: React.ReactNode; tint?: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.chip,
        active && { backgroundColor: tint, borderColor: tint },
        pressed && { opacity: 0.8 },
      ]}
    >
      {icon}
      <Text style={[s.chipText, active && { color: colors.onRose, fontFamily: font.bold }]}>{label}</Text>
    </Pressable>
  );
}

export function PowerButton({ running, onPress, tint = colors.rose, startLabel = 'Start session' }: { running: boolean; onPress: () => void; tint?: string; startLabel?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.power,
        running ? { backgroundColor: colors.danger } : { backgroundColor: tint },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {running ? <Square size={20} color="#2A0614" fill="#2A0614" /> : <Play size={20} color="#2A0614" fill="#2A0614" />}
      <Text style={s.powerText}>{running ? 'Stop now' : startLabel}</Text>
    </Pressable>
  );
}

export function Slider({
  value, onChange, min = 0, max = 100, step = 1, color = colors.rose, label, suffix = '%',
}: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; color?: string; label?: string; suffix?: string }) {
  const [w, setW] = useState(0);
  const wRef = useRef(0);
  const cbRef = useRef(onChange);
  cbRef.current = onChange;
  const cfg = useRef({ min, max, step });
  cfg.current = { min, max, step };

  const apply = (x: number) => {
    if (!wRef.current) return;
    const r = Math.min(1, Math.max(0, x / wRef.current));
    const { min: mn, max: mx, step: st } = cfg.current;
    cbRef.current(Math.min(mx, Math.max(mn, Math.round((mn + r * (mx - mn)) / st) * st)));
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => apply(e.nativeEvent.locationX),
      onPanResponderMove: (e) => apply(e.nativeEvent.locationX),
    })
  ).current;
  const pct = (value - min) / (max - min);
  return (
    <View>
      {label ? (
        <View style={s.sliderLabelRow}>
          <Text style={s.sliderLabel}>{label}</Text>
          <Text style={[s.sliderValue, { color }]}>{value}{suffix}</Text>
        </View>
      ) : null}
      <View
        {...pan.panHandlers}
        onLayout={(e) => {
          wRef.current = e.nativeEvent.layout.width;
          setW(e.nativeEvent.layout.width);
        }}
        style={s.sliderHit}
        accessibilityRole="adjustable"
        accessibilityValue={{ min, max, now: value }}
      >
        <View pointerEvents="none" style={s.sliderTrack}>
          <View style={[s.sliderFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
        </View>
        <View pointerEvents="none" style={[s.sliderThumb, { left: Math.max(0, pct * w - 13), borderColor: color }]} />
      </View>
    </View>
  );
}

export function Stepper({ value, onChange, min, max, step = 1, label, hint, tint = colors.rose }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label: string; hint?: string; tint?: string }) {
  return (
    <View style={s.stepRow}>
      <View style={{ flex: 1 }}>
        <Text style={s.sliderLabel}>{label}</Text>
        {hint ? <Text style={s.hint}>{hint}</Text> : null}
      </View>
      <Pressable style={s.stepBtn} onPress={() => onChange(Math.max(min, value - step))}>
        <Text style={s.stepGlyph}>–</Text>
      </Pressable>
      <Text style={[s.stepValue, { color: tint }]}>+{value}</Text>
      <Pressable style={s.stepBtn} onPress={() => onChange(Math.min(max, value + step))}>
        <Text style={s.stepGlyph}>+</Text>
      </Pressable>
    </View>
  );
}

export function Meter({ label, value, limit, color }: { label: string; value: number; limit: number; color: string }) {
  const pct = limit > 0 ? Math.min(1, value / limit) : 0;
  return (
    <View style={s.meterRow}>
      <Text style={[s.meterLabel, { color }]}>{label}</Text>
      <View style={s.meterTrack}>
        <View style={[s.meterFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={s.meterNum}>{Math.round(value)}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  iconBtn: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: colors.text, fontFamily: font.black, fontSize: type.xxl, letterSpacing: -0.4 },
  headerSub: { color: colors.textFaint, fontFamily: font.medium, fontSize: type.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.lg, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipText: { color: colors.textDim, fontFamily: font.semi, fontSize: type.sm },
  power: { height: 60, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.md },
  powerText: { color: '#2A0614', fontFamily: font.black, fontSize: type.lg, letterSpacing: 0.2 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  sliderLabel: { color: colors.text, fontFamily: font.semi, fontSize: type.sm },
  sliderValue: { fontFamily: font.bold, fontSize: type.sm },
  sliderHit: { height: 36, justifyContent: 'center' },
  sliderTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceHi, overflow: 'hidden' },
  sliderFill: { height: 6, borderRadius: 3 },
  sliderThumb: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: colors.text, borderWidth: 3, top: 5 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  hint: { color: colors.textFaint, fontFamily: font.regular, fontSize: type.xs, marginTop: 2 },
  stepBtn: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  stepGlyph: { color: colors.text, fontFamily: font.bold, fontSize: type.xl, marginTop: -2 },
  stepValue: { minWidth: 44, textAlign: 'center', fontFamily: font.black, fontSize: type.lg },
  meterRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  meterLabel: { width: 14, fontFamily: font.black, fontSize: type.sm },
  meterTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.surfaceHi, overflow: 'hidden' },
  meterFill: { height: 8, borderRadius: 4 },
  meterNum: { width: 28, textAlign: 'right', color: colors.text, fontFamily: font.bold, fontSize: type.sm, fontVariant: ['tabular-nums'] },
});
