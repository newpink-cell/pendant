/**
 * PENDANT — screens/Artwork.tsx
 * S4.04. Tap the artwork half of any diptych and meet the work itself:
 * museum credit, and how many exposures across every wall have landed on it.
 *
 * The pairing count is deliberately corpus-wide rather than personal — the
 * point is that a Hokusai wave catches bedsheets in a dozen cities at once.
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView as SAV } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { gallery, pigment, radius, space, type as T } from '../theme';
import { fetchArtwork, ArtworkRecord } from '../lib/pendants';

export default function Artwork({
  artworkId,
  onBack,
}: {
  artworkId: string;
  onBack: () => void;
}) {
  const [a, setA] = useState<ArtworkRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArtwork(artworkId)
      .then(setA)
      .catch((e) => setError(e?.message ?? 'THIS WORK IS UNREACHABLE'));
  }, [artworkId]);

  if (error || (a === null && error)) {
    return (
      <SAV style={styles.root}>
        <View style={styles.center}>
          <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
          <Pressable onPress={onBack}>
            <Text style={[styles.micro, styles.underline]}>BACK</Text>
          </Pressable>
        </View>
      </SAV>
    );
  }

  if (!a) {
    return (
      <SAV style={styles.root}>
        <View style={styles.center}>
          <ActivityIndicator color={gallery.inkMuted} />
        </View>
      </SAV>
    );
  }

  return (
    <SAV style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onBack} hitSlop={8}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Image source={a.image_url} style={styles.plate} contentFit="contain" transition={220} />

        <View style={styles.label}>
          <Text style={styles.artist}>{a.artist || 'Unknown artist'}</Text>
          <Text style={styles.title}>
            {a.title}
            {a.date_display ? `, ${a.date_display}` : ''}
          </Text>
          {!!a.medium && <Text style={styles.line}>{a.medium}</Text>}
          <Text style={styles.credit}>{a.museum?.toUpperCase()}</Text>
          <Text style={styles.credit}>{a.credit?.toUpperCase()}</Text>
        </View>

        <View style={styles.rule} />

        <Text style={styles.stat}>
          {a.pairings === 0
            ? 'NOT YET PAIRED WITH ANY EXPOSURE'
            : a.pairings === 1
              ? 'PAIRED ONCE'
              : `PAIRED ${a.pairings.toLocaleString()} TIMES`}
        </Text>

        {!!a.source_url && (
          <Pressable
            onPress={() => Linking.openURL(a.source_url!)}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaText}>VISIT THE MUSEUM RECORD</Text>
          </Pressable>
        )}

        <Text style={styles.pd}>
          PUBLIC DOMAIN · PENDANT MATCHES ONLY WORKS FREE OF COPYRIGHT
        </Text>
      </ScrollView>
    </SAV>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  scroll: { padding: space.x5, paddingBottom: space.x9, gap: space.x4 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },

  plate: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: gallery.raised,
    borderRadius: radius.sm,
  },

  label: { gap: space.x1 },
  artist: { ...T.label, color: gallery.ink },
  title: { ...T.title, color: gallery.ink },
  line: { ...T.bodySm, color: gallery.inkMuted },
  credit: { ...T.micro, color: gallery.inkFaint, marginTop: space.x1 },

  rule: { height: 1, backgroundColor: gallery.line },
  stat: { ...T.micro, color: gallery.inkMuted },

  cta: {
    marginTop: space.x2,
    borderWidth: 1,
    borderColor: gallery.line,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.micro, color: gallery.ink },

  pd: { ...T.micro, color: gallery.inkFaint, textAlign: 'center', marginTop: space.x3 },

  micro: { ...T.micro, color: gallery.inkMuted },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});