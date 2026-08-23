/**
 * PENDANT — screens/ShareCard.tsx
 * The thing that travels. A 1080×1350 portrait plate: diptych, museum wall
 * label, caption, and the handle — so a stranger who sees it in a group chat
 * can find the wall it came from.
 *
 * Rendered offscreen at 3x from a 360×450 layout, captured with view-shot,
 * handed to the OS share sheet. No media-library permission needed.
 */

import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

import { gallery, pigment, radius, space, tierOf, tiers, type as T } from '../theme';
import { PendantFull } from '../lib/pendants';

const pad3 = (n: number) => String(n).padStart(3, '0');

export default function ShareCard({
  p,
  handle,
  displayName,
  onBack,
}: {
  p: PendantFull;
  handle: string | null;
  displayName: string | null;
  onBack: () => void;
}) {
  const shotRef = useRef<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tier = p.tier ? tiers[tierOf(p.tier)] : null;

  const share = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      if (!shotRef.current) throw new Error('THE CARD IS NOT READY');
      const uri = await shotRef.current.capture();
      if (!(await Sharing.isAvailableAsync())) throw new Error('SHARING UNAVAILABLE ON THIS DEVICE');
      await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', dialogTitle: 'Share the pair' });
    } catch (e: any) {
      setError((e?.message ?? 'THE CARD DID NOT RENDER').toUpperCase());
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={onBack} hitSlop={8}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.h1}>Share the pair</Text>

        {/* the captured plate — also the on-screen preview */}
        <ViewShot
          ref={shotRef}
          style={styles.plateWrap}
          options={{ format: 'jpg', quality: 0.95, result: 'tmpfile' }}
        >
          <View style={styles.plate}>
            <View style={styles.diptych}>
              <Image source={p.photoUrl} style={styles.half} contentFit="cover" />
              <View style={styles.seam} />
              <Image source={p.artwork_url ?? undefined} style={styles.half} contentFit="cover" />
            </View>

            <View style={styles.body}>
              {!!p.caption && <Text style={styles.caption}>“{p.caption}”</Text>}

              <View style={styles.labelBlock}>
                <Text style={styles.cardArtist}>{displayName ?? 'Unknown'}</Text>
                <Text style={styles.cardTitle}>After {p.artwork_artist || 'unknown hand'}</Text>
                <Text style={styles.cardLine}>
                  {p.artwork_title}
                  {p.artwork_date ? `, ${p.artwork_date}` : ''}
                </Text>
              </View>

              <View style={styles.footRow}>
                <Text style={styles.foot}>PENDANT No. {pad3(p.seq)}</Text>
                {tier && (
                  <View style={styles.tierWrap}>
                    <View style={[styles.dot, { backgroundColor: tier.color }]} />
                    <Text style={styles.foot}>
                      {tier.label} · {p.score}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.rule} />
              <Text style={styles.mark}>PENDANT · @{handle ?? 'pendant'}</Text>
            </View>
          </View>
        </ViewShot>

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          onPress={share}
          disabled={busy}
          style={({ pressed }) => [styles.cta, (pressed || busy) && { opacity: 0.85 }]}
        >
          {busy ? (
            <ActivityIndicator color={gallery.bg} />
          ) : (
            <Text style={styles.ctaText}>SHARE THE CARD</Text>
          )}
        </Pressable>

        <Text style={styles.note}>
          The card carries your handle, so anyone who sees it can find whatever you have hung
          publicly.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  scroll: { padding: space.x5, paddingBottom: space.x9, gap: space.x4 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  h1: { ...T.display, color: gallery.ink },

  plateWrap: { alignSelf: 'center' },
  plate: { width: 320, backgroundColor: gallery.bg, borderWidth: 1, borderColor: gallery.line },

  diptych: { flexDirection: 'row', width: 320, height: 213, backgroundColor: gallery.raised },
  half: { flex: 1, height: '100%' },
  seam: { width: 2, backgroundColor: gallery.bg },

  body: { padding: 20, gap: 14 },
  caption: { ...T.bodySm, color: gallery.ink, fontStyle: 'italic' },

  labelBlock: { gap: 2 },
  cardArtist: { ...T.micro, color: gallery.inkMuted },
  cardTitle: { ...T.title, fontSize: 20, lineHeight: 24, color: gallery.ink },
  cardLine: { ...T.bodySm, color: gallery.inkMuted },

  footRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  foot: { ...T.micro, color: gallery.inkFaint },
  tierWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },

  rule: { height: 1, backgroundColor: gallery.line },
  mark: { ...T.micro, color: gallery.ink },

  error: { ...T.micro, color: pigment.vermilion, textAlign: 'center' },

  cta: {
    backgroundColor: gallery.ink,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.micro, color: gallery.bg },

  note: { ...T.micro, color: gallery.inkFaint, textAlign: 'center' },
});