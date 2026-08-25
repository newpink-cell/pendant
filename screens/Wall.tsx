/**
 * PENDANT — screens/Wall.tsx (drop 3)
 * FLAT wall, no rooms. 2-col grid in seq order. Hung = mini diptych with a
 * numbered label and tier dot. Burned = charred gap tile: the streak
 * survived, the wall kept the receipt.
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

import { gallery, darkroom, pigment, radius, seam, space, type as T, tiers, tierOf } from '../theme';
import { getProfile, Profile } from '../lib/auth';
import { fetchWall, PendantRow, Wall as WallData } from '../lib/pendants';

const pad3 = (n: number) => String(n).padStart(3, '0');

export default function Wall({ onBack, onOpen }: { onBack: () => void; onOpen: (id: string) => void }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wall, setWall] = useState<WallData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([getProfile(), fetchWall()])
      .then(([p, w]) => {
        setProfile(p);
        setWall(w);
      })
      .catch((e) => setError(e?.message ?? 'THE WALL IS UNREACHABLE'));
  }, []);

  useEffect(load, [load]);

  const hungCount = wall?.pendants.filter((p) => p.status === 'hung').length ?? 0;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{profile?.display_name ?? '—'}</Text>
          {profile != null && profile.streak > 0 && (
            <View style={styles.dayChip}>
              <Text style={styles.dayChipText}>DAY {String(profile.streak).padStart(2, '0')}</Text>
            </View>
          )}
        </View>
        <Text style={styles.micro}>
          {profile ? `@${profile.handle} · ` : ''}
          {hungCount} HUNG
          {wall && wall.pendants.length !== hungCount
            ? ` · ${wall.pendants.length - hungCount} BURNED`
            : ''}
        </Text>
      </View>

      {wall == null && error == null && (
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

      {wall != null && wall.pendants.length === 0 && (
        <View style={styles.center}>
          <View style={styles.ghost}>
            <View style={styles.ghostHalf} />
            <View style={{ width: seam }} />
            <View style={styles.ghostHalf} />
          </View>
          <Text style={styles.micro}>NOTHING HANGS YET</Text>
          <Text style={styles.microFaint}>THE NEXT WINDOW DECIDES THAT</Text>
        </View>
      )}

      {wall != null && wall.pendants.length > 0 && (
        <FlatList
          data={wall.pendants}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: space.x3 }}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) =>
            item.status === 'hung' ? (
              <HungTile
                onPress={() => onOpen(item.id)}
                p={item}
                photoUrl={item.photo_path ? wall.photoUrls[item.photo_path] : undefined}
              />
            ) : (
              <BurnedTile p={item} onPress={() => onOpen(item.id)} />
            )
          }
        />
      )}

      <View style={styles.wallFoot}>
        <Pressable onPress={onBack} style={({ pressed }) => pressed && { opacity: 0.7 }}>
          <Text style={[styles.micro, styles.underline]}>BACK TO THE DARKROOM</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function HungTile({ p, photoUrl, onPress }: { p: PendantRow; photoUrl?: string; onPress: () => void }) {
  const tier = p.tier ? tiers[tierOf(p.tier)] : null;
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <View style={styles.diptych}>
        <Image source={photoUrl} style={styles.half} contentFit="cover" transition={150} cachePolicy="memory-disk" />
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
    </Pressable>
  );
}

function BurnedTile({ p, onPress }: { p: PendantRow; onPress: () => void }) {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <View style={[styles.diptych, styles.burned]}>
        <View style={styles.ember} />
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.labelNo}>No. {pad3(p.seq)}</Text>
      </View>
      <Text style={styles.labelArtist}>BURNED</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x4 },

  header: {
    paddingHorizontal: space.x5,
    paddingTop: space.x6,
    paddingBottom: space.x4,
    gap: space.x2,
    borderBottomWidth: 1,
    borderBottomColor: gallery.line,
  },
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

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },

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

  burned: { backgroundColor: darkroom.bg, alignItems: 'center', justifyContent: 'center' },
  ember: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: pigment.vermilion,
    opacity: 0.6,
  },

  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  labelNo: { ...T.micro, color: gallery.ink },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  labelScore: { ...T.micro, color: gallery.inkFaint, marginLeft: 'auto' },
  labelArtist: { ...T.micro, color: gallery.inkFaint },
  foot: { alignItems: 'center', paddingBottom: space.x6 },

  ghost: {
    flexDirection: 'row',
    width: 180,
    aspectRatio: 1.5,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: gallery.inkFaint,
    borderRadius: radius.sm,
    padding: space.x2,
  },
  wallFoot: { alignItems: 'center', paddingBottom: 24 },
  ghostHalf: { flex: 1, backgroundColor: gallery.raised, borderRadius: radius.sm },
});
