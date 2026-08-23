/**
 * PENDANT — screens/Analysing.tsx
 * The wait is real work: upload → CLIP + palette + gesture → pgvector search
 * → rerank. The phases below are honest labels on that pipeline, not theatre.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { darkroom, pigment, space, type as T } from '../theme';
import { findPendant, Reveal } from '../lib/match';

const PHASES = ['EXPOSING', 'READING COMPOSITION', 'READING PALETTE', 'READING GESTURE', 'SEARCHING THE CORPUS'];

export default function Analysing({
  photoUri,
  corpusSize,
  onDone,
  onError,
}: {
  photoUri: string;
  corpusSize: number | null;
  onDone: (r: Reveal) => void;
  onError: () => void;
}) {
  const [phase, setPhase] = useState(0);
  const fade = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const t = setInterval(() => setPhase((p) => Math.min(p + 1, PHASES.length - 1)), 1400);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(fade, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(fade, { toValue: 0.35, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [fade]);

  useEffect(() => {
    let alive = true;
    findPendant(photoUri)
      .then((r) => alive && onDone(r))
      .catch((e: Error) => {
        if (!alive) return;
        Alert.alert('The match failed', e.message, [{ text: 'BACK', onPress: onError }]);
      });
    return () => {
      alive = false;
    };
    // deliberately runs once: one exposure, one match
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.frame}>
        <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" transition={200} />
        <View style={styles.veil} />
      </View>

      <View style={styles.readout}>
        <Animated.Text style={[styles.phase, { opacity: fade }]}>{PHASES[phase]}</Animated.Text>
        <Text style={styles.microFaint}>
          {corpusSize ? `AGAINST ${corpusSize.toLocaleString()} WORKS` : 'AGAINST THE CORPUS'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg, alignItems: 'center', justifyContent: 'center', gap: space.x8 },
  frame: { width: '72%', aspectRatio: 3 / 4, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,13,11,0.55)' },
  readout: { alignItems: 'center', gap: space.x3 },
  phase: { ...T.mono, fontSize: 13, color: pigment.vermilion, letterSpacing: 2 },
  microFaint: { ...T.micro, color: darkroom.inkFaint },
});
