/**
 * PENDANT — screens/Splash.tsx
 * S1.00, animated. The two panels rise and settle, the wordmark fades in
 * beneath them, the colophon appears last. Hands off after ~1.9s.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { darkroom, pigment, seam, type as T } from '../theme';

export default function Splash({ onDone }: { onDone: () => void }) {
  const rects = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const tag = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(rects, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(word, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(tag, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.delay(450),
    ]).start(() => onDone());
  }, [rects, word, tag, onDone]);

  const rise = rects.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  const settle = word.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  return (
    <View style={styles.root}>
      <View style={styles.center}>
        <Animated.View
          style={[styles.mark, { opacity: rects, transform: [{ translateY: rise }] }]}
        >
          <View style={styles.rectA} />
          <View style={{ width: seam }} />
          <View style={styles.rectB} />
        </Animated.View>

        <Animated.Text
          style={[styles.wordmark, { opacity: word, transform: [{ translateY: settle }] }]}
        >
          PENDANT
        </Animated.Text>

        <Animated.Text style={[styles.tagline, { opacity: word }]}>
          Every picture has a pair.
        </Animated.Text>
      </View>

      <Animated.Text style={[styles.colophon, { opacity: tag }]}>
        A DAILY MUSEUM OF COINCIDENCE
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: darkroom.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { alignItems: 'center', gap: 18 },

  mark: { flexDirection: 'row' },
  rectA: { width: 26, height: 34, backgroundColor: pigment.vermilion },
  rectB: { width: 26, height: 34, backgroundColor: darkroom.ink },

  wordmark: { ...T.wordmark, color: darkroom.ink },
  tagline: { ...T.bodySm, color: darkroom.inkMuted },

  colophon: {
    ...T.micro,
    color: darkroom.inkFaint,
    position: 'absolute',
    bottom: 56,
  },
});