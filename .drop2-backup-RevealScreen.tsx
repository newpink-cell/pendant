/**
 * PENDANT — screens/RevealScreen.tsx
 * The payoff. Darkroom gives way to gallery: photo left, artwork right, a 2px
 * seam between them, and a museum wall label underneath.
 */

import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';

import { gallery, plaster, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { artworkImageUri, Reveal } from '../lib/match';

export default function RevealScreen({
  photoUri,
  reveal,
  onFinish,
}: {
  photoUri: string;
  reveal: Reveal;
  onFinish: () => void;
}) {
  const tier = tiers[tierOf(reveal.tier)];

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ---------- the diptych ---------- */}
        <View style={styles.diptych}>
          <Image source={{ uri: photoUri }} style={styles.half} contentFit="cover" transition={280} />
          <View style={styles.seam} />
          <Image
            source={{ uri: artworkImageUri(reveal) }}
            style={styles.half}
            contentFit="cover"
            transition={280}
          />
        </View>

        {/* ---------- the verdict ---------- */}
        <View style={styles.verdict}>
          <View style={[styles.chip, { backgroundColor: tier.color }]}>
            <Text style={[styles.chipText, { color: tier.onColor }]}>{tier.label}</Text>
          </View>
          <Text style={styles.score}>{reveal.score}</Text>
        </View>

        <Text style={styles.why}>{reveal.why}</Text>

        {/* ---------- the three axes ---------- */}
        <View style={styles.axes}>
          <Axis label="COMPOSITION" value={reveal.comp_score} color={tier.color} />
          <Axis label="PALETTE" value={reveal.palette_score} color={tier.color} />
          <Axis label="GESTURE" value={reveal.gesture_score} color={tier.color} />
        </View>

        {/* ---------- the wall label ---------- */}
        <View style={styles.label}>
          <Text style={styles.labelArtist}>{reveal.artist || 'Unknown artist'}</Text>
          <Text style={styles.labelTitle}>{reveal.title}</Text>
          {!!reveal.date_display && <Text style={styles.labelLine}>{reveal.date_display}</Text>}
          {!!reveal.medium && <Text style={styles.labelLine}>{reveal.medium}</Text>}
          <Text style={styles.labelMicro}>{reveal.museum.toUpperCase()}</Text>
          <Text style={styles.labelMicro}>{reveal.credit.toUpperCase()}</Text>
        </View>

        {/* ---------- hang it or burn it ---------- */}
        <View style={styles.actions}>
          <Pressable onPress={onFinish} style={({ pressed }) => [styles.hang, pressed && { opacity: 0.85 }]}>
            <Text style={styles.hangText}>HANG IT</Text>
          </Pressable>
          <Pressable onPress={onFinish} style={({ pressed }) => [styles.burn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.burnText}>BURN IT</Text>
          </Pressable>
        </View>
        {/* delete this line once drop 3 wires the write */}
        <Text style={styles.stub}>NOT YET SAVED — PERSISTENCE LANDS NEXT DROP</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Axis({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.axis}>
      <View style={styles.axisHead}>
        <Text style={styles.axisLabel}>{label}</Text>
        <Text style={styles.axisValue}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  scroll: { padding: space.x4, paddingBottom: space.x9, gap: space.x5 },

  diptych: { flexDirection: 'row', aspectRatio: 3 / 2, backgroundColor: plaster.p200 },
  half: { flex: 1, height: '100%' },
  seam: { width: seam, backgroundColor: gallery.bg },

  verdict: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { paddingHorizontal: space.x3, paddingVertical: space.x2, borderRadius: radius.lg },
  chipText: { ...T.micro },
  score: { ...T.numeral, color: gallery.ink },

  why: { ...T.body, color: gallery.inkMuted },

  axes: { gap: space.x3 },
  axis: { gap: space.x1 },
  axisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  axisLabel: { ...T.micro, color: gallery.inkFaint },
  axisValue: { ...T.mono, color: gallery.inkMuted },
  track: { height: 4, backgroundColor: gallery.line, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.sm },

  label: {
    borderTopWidth: 1,
    borderTopColor: gallery.line,
    paddingTop: space.x4,
    gap: space.x1,
  },
  labelArtist: { ...T.label, color: gallery.ink },
  labelTitle: { ...T.title, color: gallery.ink },
  labelLine: { ...T.bodySm, color: gallery.inkMuted },
  labelMicro: { ...T.micro, color: gallery.inkFaint, marginTop: space.x1 },

  actions: { flexDirection: 'row', gap: space.x3 },
  hang: {
    flex: 1,
    backgroundColor: gallery.ink,
    paddingVertical: space.x4,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  hangText: { ...T.micro, color: gallery.bg },
  burn: {
    flex: 1,
    borderWidth: 1,
    borderColor: gallery.line,
    paddingVertical: space.x4,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  burnText: { ...T.micro, color: gallery.inkMuted },

  stub: { ...T.micro, color: gallery.inkFaint, textAlign: 'center' },
});
