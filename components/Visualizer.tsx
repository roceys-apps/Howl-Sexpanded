import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Path, Stop } from 'react-native-svg';
import { HISTORY, Point } from '@/lib/engine';
import type { CatalogItem } from '@/lib/catalog';
import { colors, font, radius, type } from '@/lib/theme';

export function LiveScope({ history, limitA, limitB, height = 150, hot = false }: { history: Point[]; limitA: number; limitB: number; height?: number; hot?: boolean }) {
  const [w, setW] = useState(0);
  const h = height;
  const step = w / (HISTORY - 1);
  const y = (v: number) => h - 4 - (v / 100) * (h - 12);
  const build = (key: 'a' | 'b') => {
    if (!w || history.length < 2) return { line: '', area: '' };
    const n = history.length;
    const pts = history.map((p, i) => [w - (n - 1 - i) * step, y(p[key])] as const);
    const line = pts.map(([x, yy], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)}`).join(' ');
    return { line, area: `${line} L${pts[n - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z` };
  };
  const A = build('a');
  const B = build('b');
  const ca = hot ? colors.hell : colors.rose;
  return (
    <View style={s.scope} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ca} stopOpacity="0.4" />
              <Stop offset="1" stopColor={ca} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.amber} stopOpacity="0.28" />
              <Stop offset="1" stopColor={colors.amber} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {history.length >= 2 && <Line x1={0} x2={w} y1={y(limitA)} y2={y(limitA)} stroke={ca} strokeOpacity={0.35} strokeDasharray="4 5" />}
          {history.length >= 2 && <Line x1={0} x2={w} y1={y(limitB)} y2={y(limitB)} stroke={colors.amber} strokeOpacity={0.3} strokeDasharray="4 5" />}
          {A.area ? <Path d={A.area} fill="url(#ga)" /> : null}
          {B.area ? <Path d={B.area} fill="url(#gb)" /> : null}
          {A.line ? <Path d={A.line} stroke={ca} strokeWidth={2.5} fill="none" strokeLinejoin="round" /> : null}
          {B.line ? <Path d={B.line} stroke={colors.amber} strokeWidth={2.5} fill="none" strokeLinejoin="round" /> : null}
        </Svg>
      )}
      {history.length < 2 && (
        <View style={s.empty} pointerEvents="none">
          <Text style={s.emptyText}>Output appears here once you start</Text>
        </View>
      )}
    </View>
  );
}

export function Sparkline({ item, color = colors.rose, width = 84, height = 40 }: { item: CatalogItem; color?: string; width?: number; height?: number }) {
  const d = useMemo(() => {
    const span = Math.min(item.durationSec, 24);
    const n = 48;
    return Array.from({ length: n }, (_, i) => {
      const v = item.sample((i / (n - 1)) * span).a;
      return `${i ? 'L' : 'M'}${((i / (n - 1)) * width).toFixed(1)} ${(height - 3 - v * (height - 6)).toFixed(1)}`;
    }).join(' ');
  }, [item, width, height]);
  return (
    <Svg width={width} height={height}>
      <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

const s = StyleSheet.create({
  scope: { borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', minHeight: 100 },
  empty: { ...(StyleSheet.absoluteFill as object), alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: colors.textFaint, fontFamily: font.medium, fontSize: type.sm },
});
