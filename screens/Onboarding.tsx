/**
 * PENDANT — screens/Onboarding.tsx
 * S1.01–S1.03, faithful to the file: the pair, one shot, the collection.
 * Each panel's illustration and copy slide in together; the dots stretch.
 * Illustrations are drawn with Views — no image assets to load or license.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { darkroom, gallery, pigment, plaster, radius, seam, space, type as T } from '../theme';

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const anim = useRef(new Animated.Value(1)).current;
  const last = i === 2;

  const go = (next: number) => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 160,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      setI(next);
      Animated.timing(anim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  };

  const slide = anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <View />
        <Pressable onPress={onDone} hitSlop={12}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.body, { opacity: anim, transform: [{ translateY: slide }] }]}>
        {i === 0 && <PanelPair />}
        {i === 1 && <PanelOneShot />}
        {i === 2 && <PanelCollection />}
      </Animated.View>

      <View style={styles.foot}>
        <View style={styles.dots}>
          {[0, 1, 2].map((n) => (
            <View key={n} style={[styles.dot, n === i && styles.dotOn]} />
          ))}
        </View>
        <Pressable
          onPress={() => (last ? onDone() : go(i + 1))}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.ctaText}>{last ? 'Open your museum' : 'Continue'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/* ------------------------------------------------ S1.01 · The pair */

function PanelPair() {
  return (
    <View style={styles.panel}>
      <Text style={styles.kicker}>PENDANT No. 001</Text>

      <View style={styles.diptych}>
        <View style={styles.photoHalf}>
          <View style={styles.photoHorizon} />
          <View style={styles.photoDisc} />
        </View>
        <View style={{ width: seam }} />
        <View style={styles.artHalf}>
          <View style={[styles.k, { top: '12%', left: '10%', width: 52, height: 52, borderRadius: 26, backgroundColor: '#3D5A80' }]} />
          <View style={[styles.k, { top: '42%', left: '48%', width: 32, height: 32, borderRadius: 16, backgroundColor: pigment.vermilion }]} />
          <View style={[styles.k, { top: '66%', left: '24%', width: 18, height: 18, borderRadius: 9, backgroundColor: '#C8A24A' }]} />
          <View style={[styles.k, { bottom: '8%', left: '6%', right: '10%', height: 16, backgroundColor: darkroom.bg, opacity: 0.85, transform: [{ rotate: '-6deg' }] }]} />
        </View>
      </View>

      <View style={styles.wallLabel}>
        <Text style={styles.labelArtist}>Wassily Kandinsky</Text>
        <Text style={styles.labelTitle}>Composition VIII, 1923</Text>
        <Text style={styles.labelLine}>Oil on canvas · Solomon R. Guggenheim Museum</Text>
      </View>

      <Text style={styles.headline}>Every picture has a pair.</Text>
      <Text style={styles.copy}>
        One photograph a day. PENDANT hangs it beside the artwork it rhymes with — matched on
        composition, palette and gesture.
      </Text>
    </View>
  );
}

/* ------------------------------------------------ S1.02 · One shot */

function PanelOneShot() {
  return (
    <View style={styles.panel}>
      <View style={styles.viewfinder}>
        <View style={styles.windowChip}>
          <View style={styles.liveDot} />
          <Text style={styles.chipText}>WINDOW CLOSES IN 04:12:09</Text>
        </View>

        <Corner style={{ top: 14, left: 14 }} h v />
        <Corner style={{ top: 14, right: 14 }} h v flipH />
        <Corner style={{ bottom: 14, left: 14 }} h v flipV />
        <Corner style={{ bottom: 14, right: 14 }} h v flipH flipV />

        <Text style={styles.vfRule}>NO GALLERY UPLOADS · NO FILTERS · NO RETAKES</Text>

        <View style={styles.vfShutter}>
          <View style={styles.vfShutterCore} />
        </View>
      </View>

      <Text style={styles.headline}>One shot. Once a day.</Text>
      <Text style={styles.copy}>
        The camera opens for a window each day. Whatever you catch is what hangs. There is no
        camera roll, no filter, no second try — the same rules a plein-air painter gets.
      </Text>
    </View>
  );
}

function Corner({
  style,
  flipH,
  flipV,
}: {
  style: object;
  h?: boolean;
  v?: boolean;
  flipH?: boolean;
  flipV?: boolean;
}) {
  return (
    <View style={[cornerStyles.wrap, style]}>
      <View
        style={[
          cornerStyles.h,
          flipH && { alignSelf: 'flex-end' },
          flipV && { top: undefined, bottom: 0 },
        ]}
      />
      <View
        style={[
          cornerStyles.v,
          flipH && { left: undefined, right: 0 },
          flipV && { top: undefined, bottom: 0 },
        ]}
      />
    </View>
  );
}

const cornerStyles = StyleSheet.create({
  wrap: { position: 'absolute', width: 18, height: 18 },
  h: { position: 'absolute', top: 0, left: 0, width: 18, height: 2, backgroundColor: darkroom.inkMuted },
  v: { position: 'absolute', top: 0, left: 0, width: 2, height: 18, backgroundColor: darkroom.inkMuted },
});

/* ------------------------------------------------ S1.03 · The collection */

const MINI = [
  ['#3D5A80', pigment.vermilion],
  ['#C8A24A', '#3D5A80'],
  [pigment.vermilion, '#5B7553'],
  ['#5B7553', '#C8A24A'],
  ['#3D5A80', '#C8A24A'],
  [pigment.vermilion, '#3D5A80'],
];

function PanelCollection() {
  return (
    <View style={styles.panel}>
      <View style={styles.miniWall}>
        {MINI.map((pair, n) => (
          <View key={n} style={styles.miniDiptych}>
            <View style={[styles.miniHalf, { backgroundColor: darkroom.surface }]} />
            <View style={{ width: 1 }} />
            <View style={[styles.miniHalf, { backgroundColor: pair[0], opacity: 0.55 }]} />
          </View>
        ))}
      </View>

      <Text style={styles.kicker}>47 DAYS · 47 WORKS · 3 EXHIBITIONS</Text>
      <View style={styles.rule} />

      <View style={styles.streakRows}>
        <StreakRow n="7 days" v="A Wall" />
        <StreakRow n="30 days" v="A Room" />
        <StreakRow n="365 days" v="A Retrospective" />
      </View>

      <Text style={styles.headline}>Your days become a museum.</Text>
      <Text style={styles.copy}>
        Every pendant is accessioned into your own collection. Keep showing up and the walls fill:
        seven days hangs a wall, thirty opens a room.
      </Text>
    </View>
  );
}

function StreakRow({ n, v }: { n: string; v: string }) {
  return (
    <View style={styles.streakRow}>
      <Text style={styles.streakN}>{n}</Text>
      <Text style={styles.streakV}>{v}</Text>
    </View>
  );
}

/* ------------------------------------------------ styles */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },

  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.x6,
    paddingTop: space.x4,
  },
  skip: { ...T.bodySm, color: darkroom.inkMuted },

  body: { flex: 1, justifyContent: 'center' },
  panel: { paddingHorizontal: space.x6, gap: space.x4 },

  kicker: { ...T.micro, color: darkroom.inkFaint },

  diptych: { flexDirection: 'row', aspectRatio: 342 / 226, borderRadius: radius.sm, overflow: 'hidden' },
  photoHalf: { flex: 1, backgroundColor: darkroom.surface, overflow: 'hidden' },
  photoHorizon: { position: 'absolute', left: 0, right: 0, top: '62%', height: 1, backgroundColor: darkroom.inkFaint },
  photoDisc: { position: 'absolute', top: '14%', left: '16%', width: 44, height: 44, borderRadius: 22, backgroundColor: '#3D5A80', opacity: 0.7 },
  artHalf: { flex: 1, backgroundColor: plaster.p200, overflow: 'hidden' },
  k: { position: 'absolute' },

  wallLabel: { gap: 2 },
  labelArtist: { ...T.micro, color: darkroom.inkMuted },
  labelTitle: { ...T.title, fontSize: 20, lineHeight: 26, color: darkroom.ink },
  labelLine: { ...T.micro, color: darkroom.inkFaint },

  headline: { ...T.display, color: darkroom.ink, marginTop: space.x2 },
  copy: { ...T.body, color: darkroom.inkMuted },

  viewfinder: {
    aspectRatio: 342 / 332,
    borderRadius: radius.sm,
    backgroundColor: darkroom.surface,
    alignItems: 'center',
    overflow: 'hidden',
  },
  windowChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.x2,
    marginTop: 20,
    paddingHorizontal: space.x3,
    paddingVertical: 6,
    borderRadius: radius.lg,
    backgroundColor: darkroom.bg,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: pigment.vermilion },
  chipText: { ...T.micro, color: darkroom.inkMuted },
  vfRule: { ...T.micro, color: darkroom.inkFaint, position: 'absolute', top: '42%' },
  vfShutter: {
    position: 'absolute',
    bottom: 22,
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: pigment.vermilion,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vfShutterCore: { width: 44, height: 44, borderRadius: 22, backgroundColor: pigment.vermilion },

  miniWall: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.x3,
    justifyContent: 'space-between',
  },
  miniDiptych: {
    width: '30%',
    aspectRatio: 104 / 74,
    flexDirection: 'row',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniHalf: { flex: 1 },

  rule: { height: 1, backgroundColor: darkroom.line },

  streakRows: { gap: space.x2 },
  streakRow: { flexDirection: 'row', gap: space.x3, alignItems: 'baseline' },
  streakN: { ...T.mono, color: darkroom.inkMuted, width: 76 },
  streakV: { ...T.title, fontSize: 18, lineHeight: 22, color: darkroom.ink },

  foot: { paddingHorizontal: space.x6, paddingBottom: space.x7, gap: space.x5 },
  dots: { flexDirection: 'row', gap: space.x2 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: darkroom.line },
  dotOn: { width: 18, backgroundColor: gallery.bg },

  cta: {
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.bodySm, color: darkroom.bg, fontWeight: '600' },
});