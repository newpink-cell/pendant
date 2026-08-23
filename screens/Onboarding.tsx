/**
 * PENDANT — screens/Onboarding.tsx
 * S1.00–S1.03. Splash, then three panels: the pair, one shot, the collection.
 * Shown once, before Claim. A stranger opening this app should understand the
 * bargain before being asked to name a wall.
 */

import React, { useState } from 'react';
import {
  Pressable,
    StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { darkroom, pigment, radius, seam, space, type as T } from '../theme';

type Panel = { kicker: string; title: string; body: string };

const PANELS: Panel[] = [
  {
    kicker: 'EVERY PICTURE HAS A PAIR',
    title: 'Every picture has a pair.',
    body:
      'One photograph a day. PENDANT hangs it beside the public-domain artwork it rhymes with — matched on composition, palette and gesture.',
  },
  {
    kicker: 'NO GALLERY · NO FILTERS · NO RETAKES',
    title: 'One shot. Once a day.',
    body:
      'The camera opens for a window each day. Whatever you catch is what hangs. There is no camera roll, no filter, no second try — the same rules a plein-air painter gets.',
  },
  {
    kicker: 'SHOWING UP IS THE RITUAL',
    title: 'Your days become a wall.',
    body:
      'Hang it and it joins the wall. Burn it and the wall keeps the gap — your streak survives either way. Only a missed window breaks it.',
  },
];

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = i === PANELS.length - 1;
  const p = PANELS[i];

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <Text style={styles.wordmark}>PENDANT</Text>
        <Pressable onPress={onDone} hitSlop={12}>
          <Text style={styles.skip}>SKIP</Text>
        </Pressable>
      </View>

      <View style={styles.stage}>
        {i === 0 && <PairMark />}
        {i === 1 && <ShutterMark />}
        {i === 2 && <WallMark />}
      </View>

      <View style={styles.copy}>
        <Text style={styles.kicker}>{p.kicker}</Text>
        <Text style={styles.title}>{p.title}</Text>
        <Text style={styles.body}>{p.body}</Text>
      </View>

      <View style={styles.foot}>
        <View style={styles.dots}>
          {PANELS.map((_, n) => (
            <View key={n} style={[styles.dot, n === i && styles.dotOn]} />
          ))}
        </View>

        <Pressable
          onPress={() => (last ? onDone() : setI(i + 1))}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.ctaText}>{last ? 'CLAIM YOUR WALL' : 'CONTINUE'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/* ---------------------------------------------------------------- marks */

function PairMark() {
  return (
    <View style={styles.diptych}>
      <View style={styles.halfDark} />
      <View style={{ width: seam }} />
      <View style={styles.halfLight} />
    </View>
  );
}

function ShutterMark() {
  return (
    <View style={styles.shutterWrap}>
      <View style={styles.shutter}>
        <View style={styles.shutterCore} />
      </View>
      <Text style={styles.markNote}>ONE EXPOSURE</Text>
    </View>
  );
}

function WallMark() {
  return (
    <View style={styles.grid}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <View key={n} style={styles.gridCell}>
          {n === 4 ? (
            <View style={styles.gapCell}>
              <View style={styles.ember} />
            </View>
          ) : (
            <View style={styles.cellDiptych}>
              <View style={styles.halfDark} />
              <View style={{ width: 1 }} />
              <View style={styles.halfLight} />
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },

  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.x6,
    paddingTop: space.x6,
  },
  wordmark: { ...T.label, color: darkroom.ink },
  skip: { ...T.micro, color: darkroom.inkFaint },

  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.x6 },

  diptych: { flexDirection: 'row', width: 240, aspectRatio: 3 / 2 },
  halfDark: { flex: 1, backgroundColor: darkroom.surface },
  halfLight: { flex: 1, backgroundColor: darkroom.inkFaint, opacity: 0.35 },

  shutterWrap: { alignItems: 'center', gap: space.x5 },
  shutter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: pigment.vermilion,
  },
  shutterCore: { width: 68, height: 68, borderRadius: 34, backgroundColor: pigment.vermilion },
  markNote: { ...T.micro, color: darkroom.inkFaint },

  grid: { width: 260, flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 },
  gridCell: { width: 82, aspectRatio: 1.4 },
  cellDiptych: { flex: 1, flexDirection: 'row' },
  gapCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: darkroom.line,
  },
  ember: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: pigment.vermilion,
    opacity: 0.7,
  },

  copy: { paddingHorizontal: space.x6, gap: space.x3 },
  kicker: { ...T.micro, color: darkroom.inkFaint },
  title: { ...T.display, color: darkroom.ink },
  body: { ...T.body, color: darkroom.inkMuted },

  foot: { paddingHorizontal: space.x6, paddingTop: space.x6, paddingBottom: space.x8, gap: space.x5 },
  dots: { flexDirection: 'row', gap: space.x2 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: darkroom.line },
  dotOn: { width: 18, backgroundColor: darkroom.inkMuted },

  cta: {
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.monoLg, color: darkroom.ink },
});