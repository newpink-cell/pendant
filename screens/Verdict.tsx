/**
 * PENDANT — screens/Verdict.tsx (drop 3)
 * saving / hung / burned / error. The burned copy is "THE WALL KEEPS THE
 * GAP" — burns take a seq slot, so the wall does remember exactly one thing.
 */

import React from 'react';
import {
  ActivityIndicator,
  Pressable,
    StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { darkroom, gallery, pigment, radius, space, tierOf, tiers, type as T } from '../theme';

export type VerdictPhase = 'saving' | 'hung' | 'burned' | 'error';

const pad = (n: number, w: number) => String(n).padStart(w, '0');

export default function Verdict({
  phase,
  choice,
  tierName,
  seq,
  streak,
  error,
  onWall,
  onShare,
  onGallery,
  onHome,
  onRetry,
}: {
  phase: VerdictPhase;
  choice: 'hung' | 'burned';
  tierName?: string | null;
  seq?: number | null;
  streak?: number | null;
  error?: string | null;
  onWall: () => void;
  onShare?: () => void;
  onGallery: () => void;
  onHome: () => void;
  onRetry: () => void;
}) {
  if (phase === 'hung') {
    const tier = tierName ? tiers[tierOf(tierName)] : null;
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: gallery.bg }]}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.body}>
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>
              <Text style={[styles.chipText, { color: tier.onColor }]}>{tier.label}</Text>
            </View>
          )}
          <Text style={[styles.display, { color: gallery.ink }]}>
            No. {pad(seq ?? 0, 3)} hangs.
          </Text>
          {streak != null && streak > 0 && (
            <Text style={[styles.mono, { color: gallery.inkMuted }]}>
              DAY {pad(streak, 2)} · THE STREAK HOLDS
            </Text>
          )}
        </View>
        <View style={styles.foot}>
          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.bg }]}>
              SEE OTHER PENDANTS OF THE DAY
            </Text>
          </Pressable>
          {onShare && (
            <Pressable
              onPress={onShare}
              style={({ pressed }) => [
                styles.cta,
                { backgroundColor: gallery.ink },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={[styles.ctaText, { color: gallery.bg }]}>SHARE THE PAIR</Text>
            </Pressable>
          )}
          <Pressable
            onPress={onWall}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: gallery.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.ink }]}>SEE YOUR WALL</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'burned') {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" />
        <View style={styles.body}>
          <View style={styles.ember} />
          <Text style={[styles.display, { color: darkroom.ink }]}>Burned.</Text>
          <Text style={[styles.micro, { color: darkroom.inkMuted }]}>THE WALL KEEPS THE GAP</Text>
          {streak != null && streak > 0 && (
            <Text style={[styles.mono, { color: darkroom.inkMuted }]}>
              DAY {pad(streak, 2)} · THE STREAK HOLDS
            </Text>
          )}
        </View>
        <View style={styles.foot}>
          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.ink }]}>
              SEE OTHER PENDANTS OF THE DAY
            </Text>
          </Pressable>
          <Pressable
            onPress={onHome}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: darkroom.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.ink }]}>RETURN TO THE DARKROOM</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'error') {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" />
        <View style={styles.body}>
          <Text style={[styles.micro, { color: pigment.vermilion }]}>
            {error ?? 'THE WRITE FAILED'}
          </Text>
          <Text style={[styles.micro, { color: darkroom.inkFaint }]}>
            THE EXPOSURE IS STILL IN HAND — NOTHING WAS LOST
          </Text>
        </View>
        <View style={styles.foot}>
          <Pressable
            onPress={onRetry}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.ink }]}>TRY AGAIN</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.body}>
        <ActivityIndicator color={darkroom.inkMuted} />
        <Text style={[styles.micro, { color: darkroom.inkMuted }]}>
          {choice === 'hung' ? 'THE WALL IS TAKING IT' : 'THE FLAME IS TAKING IT'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.x4,
    paddingHorizontal: space.x6,
  },
  foot: { alignItems: 'center', gap: space.x5, paddingBottom: space.x8, paddingHorizontal: space.x6 },

  display: { ...T.display },
  micro: { ...T.micro, textAlign: 'center' },
  mono: { ...T.mono },

  chip: { paddingHorizontal: space.x3, paddingVertical: space.x2, borderRadius: radius.lg },
  chipText: { ...T.micro },

  ember: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: pigment.vermilion,
    opacity: 0.7,
    shadowColor: pigment.vermilion,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },

  cta: {
    alignSelf: 'stretch',
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaGhost: { backgroundColor: 'transparent', borderWidth: 1 },
  ctaText: { ...T.monoLg },
  link: { ...T.micro, textDecorationLine: 'underline' },
});
