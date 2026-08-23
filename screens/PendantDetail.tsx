/**
 * PENDANT — screens/PendantDetail.tsx
 * S5.02 / R4. Tap a tile on the wall, get the full accession record:
 * diptych, wall label in the artist's voice, the three axes, provenance.
 *
 * "Take it off the wall" is deliberately absent — pendants have no delete
 * policy. What you hung stays hung.
 */

import React, { useEffect, useState } from 'react';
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

import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { fetchPendant, PendantFull } from '../lib/pendants';

const pad3 = (n: number) => String(n).padStart(3, '0');

const accession = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

export default function PendantDetail({
  id,
  displayName,
  onBack,
  onOpenArtwork,
  onShare,
}: {
  id: string;
  displayName: string | null;
  onBack: () => void;
  onOpenArtwork: (artworkId: string) => void;
  onShare: (p: PendantFull) => void;
}) {
  const [p, setP] = useState<PendantFull | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPendant(id)
      .then(setP)
      .catch((e) => setError(e?.message ?? 'THIS RECORD IS UNREACHABLE'));
  }, [id]);

  if (error) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.center}>
          <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
          <Pressable onPress={onBack}>
            <Text style={[styles.micro, styles.underline]}>BACK</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!p) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.center}>
          <ActivityIndicator color={gallery.inkMuted} />
        </View>
      </SafeAreaView>
    );
  }

  const burned = p.status === 'burned';
  const tier = p.tier ? tiers[tierOf(p.tier)] : null;

  const shotMinsIn =
    p.window_opens_at != null
      ? Math.max(0, Math.round((Date.parse(p.created_at) - Date.parse(p.window_opens_at)) / 60000))
      : null;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onBack} hitSlop={16} style={styles.backHit}>
          <Text style={styles.back}>← Your collection</Text>
        </Pressable>

        <Text style={styles.acc}>
          PENDANT No. {pad3(p.seq)} · ACC. {accession(p.created_at)}
        </Text>

        {burned ? (
          <View style={[styles.diptych, styles.burnedFrame]}>
            <View style={styles.ember} />
          </View>
        ) : (
          <View style={styles.diptych}>
            <Image source={p.photoUrl} style={styles.half} contentFit="cover" transition={200} />
            <View style={styles.seam} />
            <Pressable style={styles.half} onPress={() => p.artwork_id && onOpenArtwork(p.artwork_id)}>
              <Image
                source={p.artwork_url ?? undefined}
                style={{ flex: 1 }}
                contentFit="cover"
                transition={200}
              />
            </Pressable>
          </View>
        )}

        {burned ? (
          <View style={styles.label}>
            <Text style={styles.labelTitle}>Burned.</Text>
            <Text style={styles.labelLine}>
              The exposure never hung. The wall keeps the gap where it would have.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.label}>
              <Text style={styles.labelArtist}>{displayName ?? 'Unknown'}</Text>
              <Text style={styles.labelTitle}>After {p.artwork_artist || 'unknown hand'}</Text>
              <Text style={styles.labelLine}>
                Digital photograph · {longDate(p.created_at)}, {clock(p.created_at)}
              </Text>
              <Text style={styles.labelLine}>
                {p.artwork_artist} · {p.artwork_title}
                {p.artwork_date ? `, ${p.artwork_date}` : ''}
              </Text>
            </View>

            <View style={styles.verdictRow}>
              {tier && (
                <View style={[styles.chip, { backgroundColor: tier.color }]}>
                  <Text style={[styles.chipText, { color: tier.onColor }]}>{tier.label}</Text>
                </View>
              )}
              <Text style={styles.score}>{p.score}</Text>
            </View>

            <View style={styles.axes}>
              <Axis label="COMPOSITION" value={p.composition ?? 0} color={tier?.color ?? gallery.ink} />
              <Axis label="PALETTE" value={p.palette ?? 0} color={tier?.color ?? gallery.ink} />
              <Axis label="GESTURE" value={p.gesture ?? 0} color={tier?.color ?? gallery.ink} />
            </View>

            {!!p.why_line && <Text style={styles.why}>{p.why_line}</Text>}
          </>
        )}

        <View style={styles.rule} />

        {!burned && (
          <Pressable
            onPress={() => onShare(p)}
            style={({ pressed }) => [styles.shareBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.shareText}>SHARE THE PAIR</Text>
          </Pressable>
        )}

        <View style={styles.provenance}>
          <Row k="HUNG" v={burned ? 'Never — burned' : longDate(p.created_at)} />
          {p.window_opens_at != null && (
            <Row
              k="WINDOW"
              v={`Opened ${clock(p.window_opens_at)} · shot ${clock(p.created_at)}${
                shotMinsIn != null ? ` · ${shotMinsIn} min in` : ''
              }`}
            />
          )}
          <Row k="EXHIBITION" v="Room I — first light" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.provRow}>
      <Text style={styles.provKey}>{k}</Text>
      <Text style={styles.provVal}>{v}</Text>
    </View>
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
        <View
          style={[
            styles.fill,
            { width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x4 },
  scroll: { padding: space.x5, paddingBottom: space.x9, gap: space.x4 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  acc: { ...T.micro, color: gallery.inkFaint },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 3 / 2,
    backgroundColor: gallery.raised,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  half: { flex: 1, height: '100%', backgroundColor: gallery.raised },
  seam: { width: seam, backgroundColor: gallery.bg },
  burnedFrame: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#0E0D0B' },
  ember: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: pigment.vermilion,
    opacity: 0.6,
  },

  label: { gap: space.x1 },
  labelArtist: { ...T.label, color: gallery.ink },
  labelTitle: { ...T.title, color: gallery.ink },
  labelLine: { ...T.bodySm, color: gallery.inkMuted },

  verdictRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { paddingHorizontal: space.x3, paddingVertical: space.x2, borderRadius: radius.lg },
  chipText: { ...T.micro },
  score: { ...T.numeral, color: gallery.ink },

  axes: { gap: space.x3 },
  axis: { gap: space.x1 },
  axisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  axisLabel: { ...T.micro, color: gallery.inkFaint },
  axisValue: { ...T.mono, color: gallery.inkMuted },
  track: { height: 4, backgroundColor: gallery.line, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.sm },

  why: { ...T.body, color: gallery.inkMuted },

  rule: { height: 1, backgroundColor: gallery.line },

  shareBtn: {
    borderWidth: 1,
    borderColor: gallery.line,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  shareText: { ...T.micro, color: gallery.ink },

  provenance: { gap: space.x3 },
  provRow: { flexDirection: 'row', gap: space.x3 },
  provKey: { ...T.micro, color: gallery.inkFaint, width: 96 },
  provVal: { ...T.bodySm, color: gallery.inkMuted, flex: 1 },

  micro: { ...T.micro, color: gallery.inkMuted },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});