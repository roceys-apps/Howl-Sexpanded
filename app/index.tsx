import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, Flame, Library, Settings, ShieldAlert, Waves } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/ui';
import { colors, font, radius, space, type } from '@/lib/theme';

type Card = {
  route: string;
  title: string;
  kicker: string;
  body: string;
  tags: string[];
  gradient: [string, string];
  icon: React.ReactNode;
  fg: string;
};

const CARDS: Card[] = [
  {
    route: '/activity/xtoys',
    title: 'XToys.app Scripts',
    kicker: 'BROWSE & PLAY',
    body: 'Pick patterns, audio envelopes and funscripts, or import any funscript by link.',
    tags: ['Patterns', 'Audio', 'Funscripts'],
    gradient: ['#3A1B52', '#1F1230'],
    icon: <Library size={26} color={colors.roseSoft} />,
    fg: colors.roseSoft,
  },
  {
    route: '/activity/pleasure',
    title: 'Slow Burn',
    kicker: 'MOST PLEASURABLE',
    body: 'A composed six-phase journey: warm-up, teasing swells, rolling waves, crescendo, afterglow.',
    tags: ['Gentle', 'Balanced', 'Intense'],
    gradient: ['#5B1A3D', '#2A1030'],
    icon: <Waves size={26} color={colors.amber} />,
    fg: colors.amber,
  },
  {
    route: '/activity/heaven-hell',
    title: 'Heaven / Hell',
    kicker: 'MOST PLEASURABLE, WITH TWISTS',
    body: 'Slow Burn with random 1 to 5 second blackouts, sudden spikes and surprise volume boosts.',
    tags: ['Blanks', 'Boosts', 'Spikes'],
    gradient: ['#6A1530', '#2B0D1E'],
    icon: <Flame size={26} color={colors.hell} />,
    fg: colors.hell,
  },
];

export default function Activities() {
  const router = useRouter();
  return (
    <Screen>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.wrap}>
          <View style={s.topRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.kicker}>HOWL · XTOYS FORK</Text>
              <Text style={s.title}>Activities</Text>
            </View>
            <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings' as any)} style={({ pressed }) => [s.gear, pressed && { opacity: 0.7 }]}>
              <Settings size={22} color={colors.text} />
            </Pressable>
          </View>
          <Text style={s.lede}>Three ways to play. Every session respects your channel limits and has a stop button within reach.</Text>

          <View style={{ gap: space.lg, marginTop: space.xl }}>
            {CARDS.map((c) => (
              <Pressable key={c.route} onPress={() => router.push(c.route as any)} style={({ pressed }) => [pressed && { transform: [{ scale: 0.985 }] }]}>
                <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.card}>
                  <View style={s.cardTop}>
                    <View style={[s.iconWrap, { borderColor: c.fg + '55' }]}>{c.icon}</View>
                    <View style={s.arrow}>
                      <ArrowRight size={18} color={colors.text} />
                    </View>
                  </View>
                  <Text style={[s.cardKicker, { color: c.fg }]}>{c.kicker}</Text>
                  <Text style={s.cardTitle}>{c.title}</Text>
                  <Text style={s.cardBody}>{c.body}</Text>
                  <View style={s.tags}>
                    {c.tags.map((t) => (
                      <View key={t} style={s.tag}>
                        <Text style={s.tagText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                </LinearGradient>
              </Pressable>
            ))}
          </View>

          <View style={s.safety}>
            <ShieldAlert size={20} color={colors.warn} />
            <Text style={s.safetyText}>
              Start low and build slowly. Keep electrodes away from the chest, neck and head, and never use while driving or in water.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: { paddingBottom: space.huge, paddingHorizontal: space.lg },
  wrap: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingTop: space.md },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  kicker: { color: colors.rose, fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.6 },
  title: { color: colors.text, fontFamily: font.black, fontSize: type.hero, letterSpacing: -1, marginTop: 2 },
  gear: { width: 46, height: 46, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  lede: { color: colors.textDim, fontFamily: font.regular, fontSize: type.md, lineHeight: 24, marginTop: space.md, maxWidth: 520 },
  card: { borderRadius: radius.lg, padding: space.xl, borderWidth: 1, borderColor: colors.line, gap: 6 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  iconWrap: { width: 52, height: 52, borderRadius: radius.pill, backgroundColor: 'rgba(0,0,0,0.28)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  arrow: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  cardKicker: { fontFamily: font.bold, fontSize: type.xs, letterSpacing: 1.4 },
  cardTitle: { color: colors.text, fontFamily: font.black, fontSize: 28, letterSpacing: -0.6 },
  cardBody: { color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 21, maxWidth: 480 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  tag: { paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: 'rgba(0,0,0,0.3)' },
  tagText: { color: colors.text, fontFamily: font.semi, fontSize: type.xs },
  safety: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', marginTop: space.xl, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  safetyText: { flex: 1, color: colors.textDim, fontFamily: font.regular, fontSize: type.sm, lineHeight: 21 },
});
