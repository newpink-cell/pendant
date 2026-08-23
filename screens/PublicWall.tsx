/**
 * PENDANT — screens/PublicWall.tsx
 * Someone else's wall, by handle. Only their public hung pendants appear —
 * burns and private work never leave the owner's own view.
 */

import React, { useCallback, useEffect, useState } from 'react';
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

import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { fetchPublicWall, PendantRow, PublicWall as Data } from '../lib/pendants';
import { isFollowing, toggleFollow } from '../lib/social';

const pad3 = (n: number) => String(n).padStart(3, '0');

export default function PublicWall({
  handle,
  onBack,
}: {
  handle: string;
  onBack: () => void;
}) {
  const [w, setW] = useState<Data | null | 'none'>(null);
  const [following, setFollowing] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    fetchPublicWall(handle)
      .then((r) => {
        setW(r ?? 'none');
        if (r) isFollowing(r.userId).then(setFollowing).catch(() => setFollowing(false));
      })
      .catch((e) => setError(e?.message ?? 'THAT WALL IS UNREACHABLE'));
  }, [handle]);

  useEffect(load, [load]);

  const follow = async () => {
    if (w === null || w === 'none' || following === null) return;
    const next = !following;
    setFollowing(next);
    try {
      await toggleFollow(w.userId, next);
    } catch {
      setFollowing(!next);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        {w !== null && w !== 'none' && (
          <>
            <View style={styles.headerRow}>
              <Text style={styles.title}>{w.displayName || `@${w.handle}`}</Text>
              {w.streak > 0 && (
                <View style={styles.dayChip}>
                  <Text style={styles.dayChipText}>DAY {String(w.streak).padStart(2, '0')}</Text>
                </View>
              )}
              <Pressable
                onPress={follow}
                disabled={following === null}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.followBtn,
                  following && styles.followBtnOn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={[styles.followText, following && styles.followTextOn]}>
                  {following === null ? '…' : following ? 'FOLLOWING' : 'FOLLOW'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.micro}>
              @{w.handle} · {w.pendants.length} HANGING PUBLICLY
            </Text>
          </>
        )}
      </View>

      {w === null && error == null && (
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

      {w === 'none' && (
        <View style={styles.center}>
          <Text style={styles.micro}>NO WALL ANSWERS TO @{handle.toUpperCase()}</Text>
        </View>
      )}

      {w !== null && w !== 'none' && w.pendants.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.micro}>NOTHING HANGS PUBLICLY HERE</Text>
          <Text style={styles.microFaint}>WHAT THEY KEEP, THEY KEEP</Text>
        </View>
      )}

      {w !== null && w !== 'none' && w.pendants.length > 0 && (
        <FlatList
          data={w.pendants}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: space.x3 }}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <Tile p={item} photoUrl={item.photo_path ? w.photoUrls[item.photo_path] : undefined} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

function Tile({ p, photoUrl }: { p: PendantRow; photoUrl?: string }) {
  const tier = p.tier ? tiers[tierOf(p.tier)] : null;
  return (
    <View style={styles.tile}>
      <View style={styles.diptych}>
        <Image source={photoUrl} style={styles.half} contentFit="cover" transition={150} />
        <View style={{ width: seam, backgroundColor: gallery.bg }} />
        <Image
          source={p.artwork_url ?? undefined}
          style={styles.half}
          contentFit="cover"
          transition={150}
        />
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.labelNo}>No. {pad3(p.seq)}</Text>
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        {p.score != null && <Text style={styles.labelScore}>{p.score}</Text>}
      </View>
      <Text style={styles.labelArtist} numberOfLines={1}>
        {p.artwork_artist || p.artwork_title || 'UNKNOWN'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },

  header: {
    paddingHorizontal: space.x5,
    paddingTop: space.x5,
    paddingBottom: space.x4,
    gap: space.x2,
    borderBottomWidth: 1,
    borderBottomColor: gallery.line,
  },
  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.x3 },
  title: { ...T.display, color: gallery.ink },
  dayChip: {
    borderWidth: 1,
    borderColor: gallery.ink,
    borderRadius: radius.sm,
    paddingHorizontal: space.x2,
    paddingVertical: 2,
  },
  dayChipText: { ...T.micro, color: gallery.ink },
  followBtn: {
    marginLeft: 'auto',
    borderWidth: 1,
    borderColor: gallery.ink,
    borderRadius: radius.sm,
    paddingHorizontal: space.x3,
    paddingVertical: 5,
  },
  followBtnOn: { backgroundColor: gallery.ink },
  followText: { ...T.micro, color: gallery.ink },
  followTextOn: { color: gallery.bg },

  grid: { padding: space.x5, gap: space.x5 },
  tile: { flex: 1, gap: space.x2 },
  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.5,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, backgroundColor: gallery.raised },

  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  labelNo: { ...T.micro, color: gallery.ink },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  labelScore: { ...T.micro, color: gallery.inkFaint, marginLeft: 'auto' },
  labelArtist: { ...T.micro, color: gallery.inkFaint },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});