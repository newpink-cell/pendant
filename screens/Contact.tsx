/**
 * PENDANT — screens/Contact.tsx (closed-test practice mode)
 * The contact sheet. Up to 10 frames from the gallery, all scored, ranked.
 * Only the top choices are shown; only ONE hangs. The rest burn unseen.
 * This screen exists for the closed test and dies at launch.
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import { darkroom, gallery, pigment, radius, space, tierOf, tiers, type as T } from '../theme';
import { findPendant, Reveal } from '../lib/match';

type Scored = { uri: string; reveal: Reveal };

export default function Contact({
  onPick,
  onCancel,
}: {
  onPick: (uri: string, reveal: Reveal) => void;
  onCancel: () => void;
}) {
  const [phase, setPhase] = useState<'idle' | 'scoring' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [ranked, setRanked] = useState<Scored[]>([]);
  const [error, setError] = useState<string | null>(null);

  const choose = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.9,
    });
    if (res.canceled || !res.assets.length) return;

    setPhase('scoring');
    setTotal(res.assets.length);
    setProgress(0);

    try {
      const scored: Scored[] = [];
      for (const a of res.assets) {
        const reveal = await findPendant(a.uri);
        scored.push({ uri: a.uri, reveal });
        setProgress((p) => p + 1);
      }
      scored.sort((x, y) => y.reveal.score - x.reveal.score);
      setRanked(scored.slice(0, 3));
      setPhase('done');
    } catch (e: any) {
      setError((e?.message ?? 'THE CONTACT SHEET FAILED').toUpperCase());
      setPhase('error');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <Pressable onPress={onCancel} hitSlop={16} style={styles.backHit}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        <Text style={styles.badge}>CLOSED TEST · PRACTICE MODE</Text>
      </View>

      {phase === 'idle' && (
        <View style={styles.center}>
          <Text style={styles.h1}>The contact sheet</Text>
          <Text style={styles.copy}>
            Pick up to ten frames from your gallery. Every one gets scored against the corpus and
            the strongest three come back. Only one hangs — the rest burn unseen.
          </Text>
          <Pressable
            onPress={choose}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaText}>Open the gallery</Text>
          </Pressable>
        </View>
      )}

      {phase === 'scoring' && (
        <View style={styles.center}>
          <ActivityIndicator color={pigment.vermilion} />
          <Text style={styles.micro}>
            SCORING {progress}/{total}
          </Text>
          <Text style={styles.microFaint}>EACH FRAME MEETS 4,366 WORKS</Text>
        </View>
      )}

      {phase === 'error' && (
        <View style={styles.center}>
          <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
          <Pressable onPress={() => setPhase('idle')}>
            <Text style={[styles.micro, styles.underline]}>TRY AGAIN</Text>
          </Pressable>
        </View>
      )}

      {phase === 'done' && (
        <FlatList
          data={ranked}
          keyExtractor={(s) => s.uri}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.h1}>
              {ranked.length === 1 ? 'The pick' : `Top ${ranked.length}`}
            </Text>
          }
          renderItem={({ item, index }) => {
            const tier = tiers[tierOf(item.reveal.tier)];
            return (
              <Pressable
                onPress={() => onPick(item.uri, item.reveal)}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
              >
                <View style={styles.cardDiptych}>
                  <Image source={{ uri: item.uri }} style={styles.half} contentFit="cover" />
                  <View style={styles.seam} />
                  <Image
                    source={{ uri: item.reveal.image_url }}
                    style={styles.half}
                    contentFit="cover"
                  />
                </View>
                <View style={styles.cardRow}>
                  <Text style={styles.rank}>#{index + 1}</Text>
                  <Text style={styles.cardArtist} numberOfLines={1}>
                    {item.reveal.artist || item.reveal.title}
                  </Text>
                  <View style={[styles.dot, { backgroundColor: tier.color }]} />
                  <Text style={styles.score}>{item.reveal.score}</Text>
                </View>
              </Pressable>
            );
          }}
          ListFooterComponent={
            <Text style={styles.microFaint}>TAP THE ONE THAT HANGS · THE REST BURN UNSEEN</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x4, padding: space.x6 },

  top: { paddingHorizontal: space.x5, paddingTop: space.x3, gap: space.x2 },
  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: darkroom.ink },
  badge: { ...T.micro, color: pigment.vermilion },

  h1: { ...T.display, color: darkroom.ink, textAlign: 'center' },
  copy: { ...T.bodySm, color: darkroom.inkMuted, textAlign: 'center' },

  cta: {
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    paddingHorizontal: space.x7,
    paddingVertical: space.x4,
  },
  ctaText: { ...T.bodySm, color: '#FFFFFF', fontWeight: '600' },

  list: { padding: space.x5, gap: space.x5, paddingBottom: space.x9 },

  card: { gap: space.x2 },
  cardDiptych: {
    flexDirection: 'row',
    aspectRatio: 1.6,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: darkroom.surface,
  },
  half: { flex: 1 },
  seam: { width: 2, backgroundColor: darkroom.bg },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.x3 },
  rank: { ...T.mono, color: darkroom.ink },
  cardArtist: { ...T.micro, color: darkroom.inkMuted, flex: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  score: { ...T.mono, color: darkroom.ink },

  micro: { ...T.micro, color: darkroom.inkMuted },
  microFaint: { ...T.micro, color: darkroom.inkFaint, textAlign: 'center' },
  underline: { textDecorationLine: 'underline', color: darkroom.ink },
});