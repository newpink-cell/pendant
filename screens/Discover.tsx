/**
 * PENDANT — screens/Discover.tsx
 * Handle search plus the recent public hangs. There is no feed and no follow
 * graph — you find a wall because someone gave you their handle, or because
 * they chose to hang something publicly and it surfaced here.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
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

import { fonts, gallery, pigment, plaster, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { feed, FeedRow, toggleFollow } from '../lib/social';

export default function Discover({
  onOpenWall,
  onBack,
}: {
  onOpenWall: (handle: string) => void;
  onBack?: () => void;
}) {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<FeedRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    feed(24, 'all')
      .then(setRows)
      .catch((e) => setError(e?.message ?? 'NOTHING ANSWERS'));
  }, []);

  useEffect(load, [load]);

  const followRow = async (r: FeedRow) => {
    const next = !r.following;
    setRows((cur) => (cur ?? []).map((x) => (x.user_id === r.user_id ? { ...x, following: next } : x)));
    try {
      await toggleFollow(r.user_id, next);
    } catch {
      load();
    }
  };

  const search = () => {
    const h = q.trim().toLowerCase().replace(/^@/, '');
    if (h.length >= 3) onOpenWall(h);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>
        )}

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
          renderItem={({ item, index }) => (
            <Rise i={index}>
              <Card r={item} onPress={() => onOpenWall(item.handle)} onFollow={() => followRow(item)} />
            </Rise>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function Card({ r, onPress, onFollow }: { r: FeedRow; onPress: () => void; onFollow: () => void }) {
  const tier = r.tier ? tiers[tierOf(r.tier)] : null;
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(r.display_name || r.handle || '?').trim().charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.cardWho}>
          <Text style={styles.who} numberOfLines={1}>{r.display_name || `@${r.handle}`}</Text>
          <Text style={styles.no}>No. {String(r.seq).padStart(3, '0')}</Text>
        </View>
        {tier && r.score != null && (
          <Text style={[styles.verdict, { color: tier.color }]}>
            {r.score}% · {tier.label}
          </Text>
        )}
      </View>

      <View style={styles.diptych}>
        <Image source={r.photoUrl} style={styles.half} contentFit="cover" transition={150} />
        <View style={styles.seam} />
        <Image
          source={r.artwork_url ?? undefined}
          style={styles.half}
          contentFit="cover"
          transition={150}
        />
      </View>

      <Text style={styles.labelArtist} numberOfLines={1}>
        After {r.artwork_artist || 'an unknown hand'}
      </Text>
      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>“{r.caption}”</Text>
      )}
      {!r.mine && (
        <Pressable onPress={onFollow} hitSlop={8} style={styles.followRow}>
          <Text style={[styles.followText, r.following && styles.followOn]}>
            {r.following ? 'FOLLOWING' : 'FOLLOW'}
          </Text>
        </Pressable>
      )}
    </Pressable>
  );
}


function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const v = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 380,
      delay: Math.min(i, 6) * 55,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, i]);
  return (
    <Animated.View
      style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}
    >
      {children}
    </Animated.View>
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

  list: { padding: space.x5, gap: space.x4 },

  card: {
    backgroundColor: gallery.surface,
    borderWidth: 1,
    borderColor: '#E3DCD1',
    borderRadius: radius.sm,
    padding: 15,
    gap: space.x3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.x3 },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 13, color: plaster.p600 },
  cardWho: { flex: 1, gap: 1 },
  who: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: gallery.ink },
  no: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },
  verdict: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, marginTop: 3 },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.63,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
  },
  seam: { width: seam, backgroundColor: plaster.p900 },
  half: { flex: 1, backgroundColor: gallery.raised },

  followRow: { alignSelf: 'flex-start', marginTop: space.x1 },
  followText: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },
  followOn: { color: pigment.vermilion },

  caption: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: gallery.ink },

  cardFoot: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  labelArtist: {
    fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26,
    letterSpacing: -0.2, color: gallery.ink,
  },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  score: { ...T.micro, color: gallery.inkFaint },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});