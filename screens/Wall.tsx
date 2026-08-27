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

import { fonts, gallery, darkroom, pigment, plaster, radius, seam, space, type as T, tiers, tierOf } from '../theme';
import { getProfile, Profile } from '../lib/auth';
import { fetchWall, PendantRow, Wall as WallData } from '../lib/pendants';

const pad3 = (n: number) => String(n).padStart(3, '0');

export default function Wall({ onBack, onOpen, onSettings }: { onBack: () => void; onOpen: (id: string) => void; onSettings?: () => void }) {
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
  const uncanny = wall?.pendants.filter((p) => p.tier === 'UNCANNY').length ?? 0;
  const topSeq = wall?.pendants.reduce((m, p) => Math.max(m, p.seq), 0) ?? 0;
  const room = Math.max(1, Math.ceil(topSeq / 30));
  const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'][room] ?? String(room);
  const since = (profile as (Profile & { created_at?: string }) | null)?.created_at;
  const sinceLabel = since
    ? new Date(since).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).toUpperCase()
    : null;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerCol}>
            <Text style={styles.title} numberOfLines={1}>{profile?.display_name ?? '—'}</Text>
            <Text style={styles.curator}>
              {profile ? `@${profile.handle}` : ''}
              {sinceLabel ? ` · CURATOR SINCE ${sinceLabel}` : ''}
            </Text>
          </View>
          {!!onSettings && (
            <Pressable onPress={onSettings} hitSlop={10} style={styles.gear}>
              <View style={styles.gearRing} />
              <View style={styles.gearCore} />
            </Pressable>
          )}
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(profile?.display_name || profile?.handle || '?').trim().charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat n={hungCount} label="PENDANTS" />
          <Stat n={uncanny} label="UNCANNY" />
          <Stat n={profile?.streak ?? 0} label="DAY STREAK" />
        </View>

        {topSeq > 0 && (
          <View style={styles.roomRow}>
            <Text style={styles.roomLabel}>
              ROOM {roman} — DAYS {(room - 1) * 30 + 1}–{room * 30} · HANGING NOW
            </Text>
            <View style={styles.roomRule} />
          </View>
        )}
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

    </SafeAreaView>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statN}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        <Text style={styles.labelNo}>No. {pad3(p.seq)}</Text>
        {p.score != null && <Text style={styles.labelScore}>{p.score}</Text>}
      </View>
      <Text style={styles.labelArtist} numberOfLines={1}>
        {p.artwork_title || p.artwork_artist || 'Untitled'}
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
  headerCol: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 36, color: gallery.ink },
  curator: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },
  gear: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  gearRing: { position: 'absolute', width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: plaster.p500 },
  gearCore: { width: 6, height: 6, borderRadius: 3, backgroundColor: plaster.p500 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 18, color: plaster.p600 },

  stats: { flexDirection: 'row', marginTop: space.x4 },
  stat: { flex: 1, gap: 2 },
  statN: { fontFamily: fonts.monoMed, fontSize: 20, lineHeight: 24, letterSpacing: 0.4, color: gallery.ink },
  statLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },

  roomRow: { marginTop: space.x5, gap: space.x3 },
  roomLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },
  roomRule: { height: 1, backgroundColor: '#E3DCD1' },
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

  grid: { padding: space.x5, gap: space.x4 },

  tile: {
    flex: 1, gap: space.x2, padding: 14,
    backgroundColor: gallery.surface, borderWidth: 1, borderColor: '#E3DCD1', borderRadius: radius.sm,
  },
  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.46,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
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
  labelNo: { fontFamily: fonts.monoMed, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: gallery.ink },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  labelScore: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400, marginLeft: 'auto' },
  labelArtist: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: plaster.p600 },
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
