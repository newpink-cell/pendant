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
import { Image } from 'expo-image';

import { darkroom, fonts, gallery, pigment, plaster, radius, space, tierOf, tiers, type as T } from '../theme';

export type VerdictPhase = 'saving' | 'hung' | 'burned' | 'error';

const pad = (n: number, w: number) => String(n).padStart(w, '0');

export default function Verdict({
  phase,
  choice,
  tierName,
  score,
  photoUri,
  artworkUri,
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
  score?: number | null;
  photoUri?: string | null;
  artworkUri?: string | null;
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
          {!!photoUri && !!artworkUri && (
            <View style={styles.pair}>
              <Image source={{ uri: photoUri }} style={styles.pairHalf} contentFit="cover" transition={220} cachePolicy="memory-disk" />
              <View style={styles.pairSeam} />
              <Image source={{ uri: artworkUri }} style={styles.pairHalf} contentFit="cover" transition={220} cachePolicy="memory-disk" />
            </View>
          )}
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>
              <Text style={[styles.chipText, { color: tier.onColor }]}>
                {tier.label}{score != null ? ` · ${score}` : ''}
              </Text>
            </View>
          )}
          <Text style={[styles.big, { color: gallery.ink }]}>Hung.</Text>
          <Text style={[styles.acc, { color: plaster.p600 }]}>
            PENDANT No. {pad(seq ?? 0, 3)}
            {streak != null && streak > 0 ? ` — DAY ${streak}` : ''}
          </Text>
          <Text style={[styles.prose, { color: plaster.p600 }]}>
            {seq && seq > 1
              ? `It joins the wall beside ${seq - 1} other${seq - 1 === 1 ? '' : 's'}. The streak holds.`
              : 'It claims the wall. The streak begins.'}
          </Text>
        </View>
        <View style={styles.foot}>
          <Pressable
            onPress={onWall}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.bg }]}>SEE YOUR WALL</Text>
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
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: gallery.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.inkMuted }]}>SEE OTHER PENDANTS</Text>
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
          <Text style={[styles.big, { color: darkroom.ink }]}>Burned.</Text>
          <Text style={[styles.acc, { color: plaster.p400 }]}>THE WALL KEEPS THE GAP</Text>
          <Text style={[styles.prose, { color: plaster.p400 }]}>
            Today's exposure is ash. Tomorrow's window is untouched, and the streak survives the fire.
          </Text>
        </View>
        <View style={styles.foot}>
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
          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: darkroom.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.inkMuted }]}>SEE OTHER PENDANTS</Text>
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
  big: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 46, textAlign: 'center' },
  acc: { fontFamily: fonts.monoMed, fontSize: 12, lineHeight: 16, letterSpacing: 1, textAlign: 'center' },
  prose: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  micro: { ...T.micro, textAlign: 'center' },
  mono: { ...T.mono },

  pair: {
    flexDirection: 'row', width: 240, height: 160,
    backgroundColor: plaster.p300, overflow: 'hidden',
  },
  pairHalf: { flex: 1, height: '100%', backgroundColor: plaster.p300 },
  pairSeam: { width: 2, backgroundColor: gallery.bg },

  chip: { paddingHorizontal: space.x3, paddingVertical: space.x2, borderRadius: radius.lg },
  chipText: { ...T.micro },

  ember: {
    width: 88,
    height: 88,
    borderRadius: 44,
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
