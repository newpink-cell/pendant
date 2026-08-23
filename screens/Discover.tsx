/**
 * PENDANT — screens/Discover.tsx
 * Handle search plus the recent public hangs. There is no feed and no follow
 * graph — you find a wall because someone gave you their handle, or because
 * they chose to hang something publicly and it surfaced here.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
    StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { recentPublic, RecentRow } from '../lib/pendants';

export default function Discover({
  onOpenWall,
  onBack,
}: {
  onOpenWall: (handle: string) => void;
  onBack: () => void;
}) {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<RecentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    recentPublic()
      .then(setRows)
      .catch((e) => setError(e?.message ?? 'NOTHING ANSWERS'));
  }, []);

  useEffect(load, [load]);

  const search = () => {
    const h = q.trim().toLowerCase().replace(/^@/, '');
    if (h.length >= 3) onOpenWall(h);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        <Text style={styles.h1}>Other walls</Text>

        <View style={styles.searchRow}>
          <Text style={styles.at}>@</Text>
          <TextInput
            value={q}
            onChangeText={(v) => setQ(v.toLowerCase())}
            onSubmitEditing={search}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            placeholder="handle"
            placeholderTextColor={gallery.inkFaint}
            style={styles.input}
          />
          <Pressable onPress={search} hitSlop={8}>
            <Text style={styles.go}>GO</Text>
          </Pressable>
        </View>
      </View>

      {rows == null && error == null && (
        <View style={styles.center}>
          <ActivityIndicator color={gallery.inkMuted} />
        </View>
      )}

      {error != null && (
        <View style={styles.center}>
          <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
          <Pressable onPress={load}>
            <Text style={[styles.micro, styles.underline]}>TRY AGAIN</Text>
          </Pressable>
        </View>
      )}

      {rows != null && rows.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.micro}>NOTHING HANGS PUBLICLY YET</Text>
          <Text style={styles.microFaint}>BE THE FIRST, OR TYPE A HANDLE ABOVE</Text>
        </View>
      )}

      {rows != null && rows.length > 0 && (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <Card r={item} onPress={() => onOpenWall(item.handle)} />}
        />
      )}
    </SafeAreaView>
  );
}

function Card({ r, onPress }: { r: RecentRow; onPress: () => void }) {
  const tier = r.tier ? tiers[tierOf(r.tier)] : null;
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.who}>{r.display_name || `@${r.handle}`}</Text>
        <Text style={styles.no}>No. {String(r.seq).padStart(3, '0')}</Text>
      </View>

      <View style={styles.diptych}>
        <Image source={r.photoUrl} style={styles.half} contentFit="cover" transition={150} />
        <View style={{ width: seam, backgroundColor: gallery.bg }} />
        <Image
          source={r.artwork_url ?? undefined}
          style={styles.half}
          contentFit="cover"
          transition={150}
        />
      </View>

      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>
          “{r.caption}”
        </Text>
      )}

      <View style={styles.cardFoot}>
        <Text style={styles.labelArtist} numberOfLines={1}>
          After {r.artwork_artist || 'unknown hand'}
        </Text>
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        {r.score != null && <Text style={styles.score}>{r.score}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },

  header: {
    paddingHorizontal: space.x5,
    paddingTop: space.x5,
    paddingBottom: space.x4,
    gap: space.x3,
    borderBottomWidth: 1,
    borderBottomColor: gallery.line,
  },
  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  h1: { ...T.display, color: gallery.ink },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.x2,
    backgroundColor: gallery.raised,
    borderRadius: radius.md,
    paddingHorizontal: space.x4,
  },
  at: { ...T.mono, color: gallery.inkFaint },
  input: { ...T.mono, flex: 1, color: gallery.ink, paddingVertical: space.x3 },
  go: { ...T.micro, color: gallery.ink },

  list: { padding: space.x5, gap: space.x6 },

  card: { gap: space.x2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  who: { ...T.label, color: gallery.ink },
  no: { ...T.micro, color: gallery.inkFaint },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.7,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, backgroundColor: gallery.raised },

  caption: { ...T.bodySm, color: gallery.inkMuted },

  cardFoot: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  labelArtist: { ...T.micro, color: gallery.inkFaint, flex: 1 },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  score: { ...T.micro, color: gallery.inkFaint },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});