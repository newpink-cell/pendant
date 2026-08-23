/**
 * PENDANT — screens/Confirm.tsx
 * S3.03. The beat between the shutter and the machine. You see what you
 * caught, and you commit before you know what it rhymes with.
 *
 * Burning here is different from burning at the Reveal: you forfeit the day
 * without ever learning what it would have paired with. The streak survives
 * either way — showing up is the ritual.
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
import { Image } from 'expo-image';

import { darkroom, gallery, pigment, radius, space, type as T } from '../theme';

export default function Confirm({
  photoUri,
  onFindPair,
  onBurn,
}: {
  photoUri: string;
  onFindPair: () => void;
  onBurn: () => void;
}) {
  const [going, setGoing] = useState(false);

  const stamp = new Date()
    .toLocaleString([], {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .toUpperCase();

  const go = (fn: () => void) => {
    if (going) return;
    setGoing(true);
    fn();
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.shot}>
        <Image source={{ uri: photoUri }} style={styles.img} contentFit="cover" transition={200} />
        <Text style={styles.stamp}>{stamp}</Text>
      </View>

      <View style={styles.sheet}>
        <View style={styles.grabber} />

        <Text style={styles.title}>This is the one.</Text>
        <Text style={styles.body}>
          You get a single exposure a day. Find its pair and decide whether to hang it — or burn it
          now, and never learn what it would have been.
        </Text>

        <Pressable
          onPress={() => go(onFindPair)}
          disabled={going}
          style={({ pressed }) => [styles.cta, (pressed || going) && { opacity: 0.85 }]}
        >
          <Text style={styles.ctaText}>FIND ITS PAIR</Text>
        </Pressable>

        <Pressable onPress={() => go(onBurn)} disabled={going} hitSlop={8}>
          <Text style={styles.burn}>BURN IT — FORFEIT THE DAY</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },

  shot: { flex: 1, backgroundColor: '#000' },
  img: { flex: 1 },
  stamp: {
    ...T.micro,
    color: gallery.bg,
    position: 'absolute',
    left: space.x5,
    bottom: space.x4,
    opacity: 0.8,
  },

  sheet: {
    backgroundColor: darkroom.bg,
    paddingHorizontal: space.x5,
    paddingTop: space.x3,
    paddingBottom: space.x8,
    gap: space.x4,
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: darkroom.line,
    alignSelf: 'center',
    marginBottom: space.x2,
  },

  title: { ...T.title, color: darkroom.ink },
  body: { ...T.bodySm, color: darkroom.inkMuted },

  cta: {
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.monoLg, color: darkroom.ink },

  burn: { ...T.micro, color: darkroom.inkFaint, textAlign: 'center' },
});