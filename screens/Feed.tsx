/**
 * PENDANT — screens/Feed.tsx
 * S4.01. Public hangs, newest first. Not an infinite scroll and not
 * algorithmic — everyone shot the same window, so this is closer to a day's
 * contact sheet than a feed.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';

import { fonts, gallery, pigment, plaster, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import { feed, FeedRow, toggleFollow, toggleStroke } from '../lib/social';

const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'JUST NOW';
  if (m < 60) return `${m} MIN AGO`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} HR${h === 1 ? '' : 'S'} AGO`;
  return `${Math.round(h / 24)} D AGO`;
};

export default function Feed({
  onOpenPost,
  onOpenWall,
  locked,
  windowOpen,
  onShoot,
  mode = 'all',
}: {
  onOpenPost: (id: string) => void;
  onOpenWall: (handle: string) => void;
  locked: boolean;
  windowOpen: boolean;
  onShoot: () => void;
  mode?: 'all' | 'following';
}) {
  const [rows, setRows] = useState<FeedRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setError(null);
    feed(24, mode)
      .then(setRows)
      .catch((e) => setError(e?.message ?? 'THE WALL IS UNREACHABLE'))
      .finally(() => setRefreshing(false));
  }, [mode]);

  useEffect(() => {
    if (!locked) load();
  }, [load, locked]);

  const followRow = async (r: FeedRow) => {
    const next = !r.following;
    setRows((cur) =>
      (cur ?? []).map((x) => (x.user_id === r.user_id ? { ...x, following: next } : x)),
    );
    try {
      await toggleFollow(r.user_id, next);
    } catch {
      load();
    }
  };

  const stroke = async (r: FeedRow) => {
    setRows((cur) =>
      (cur ?? []).map((x) =>
        x.id === r.id
          ? { ...x, reacted: !x.reacted, strokes: x.strokes + (x.reacted ? -1 : 1) }
          : x,
      ),
    );
    try {
      await toggleStroke(r.id, !r.reacted);
    } catch {
      load();
    }
  };

  if (locked) {
    return (
      <View style={styles.center}>
        <View style={styles.lockPlate} />
        <Text style={styles.micro}>THE GALLERY OPENS TO THOSE WHO SHOOT</Text>
        <Text style={styles.microFaint}>
          {windowOpen
            ? 'HANG YOUR FIRST PENDANT AND IT STAYS OPEN'
            : 'THE WINDOW HAS PASSED · YOUR FIRST IS TOMORROW'}
        </Text>
        {windowOpen && (
          <Pressable
            onPress={onShoot}
            style={({ pressed }) => [styles.lockCta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.lockCtaText}>OPEN THE CAMERA</Text>
          </Pressable>
        )}
      </View>
    );
  }

  if (rows == null && error == null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={gallery.inkMuted} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
        <Pressable onPress={load}>
          <Text style={[styles.micro, styles.underline]}>TRY AGAIN</Text>
        </Pressable>
      </View>
    );
  }

  if (rows!.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.micro}>
          {mode === 'following' ? 'YOU FOLLOW NO WALLS YET' : 'NOTHING HANGS PUBLICLY YET'}
        </Text>
        <Text style={styles.microFaint}>
          {mode === 'following'
            ? 'FIND ONE IN DISCOVER AND FOLLOW IT'
            : 'HANG ONE AS “ANYONE” AND IT APPEARS HERE'}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={rows!}
      keyExtractor={(r) => r.id}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          tintColor={gallery.inkMuted}
        />
      }
      renderItem={({ item, index }) => (
        <Rise i={index}><Post
          r={item}
          onOpen={() => onOpenPost(item.id)}
          onWall={() => onOpenWall(item.handle)}
          onStroke={() => stroke(item)}
          onFollow={() => followRow(item)}
        /></Rise>
      )}
    />
  );
}

function Post({
  r,
  onOpen,
  onWall,
  onStroke,
  onFollow,
}: {
  r: FeedRow;
  onOpen: () => void;
  onWall: () => void;
  onStroke: () => void;
  onFollow: () => void;
}) {
  const tier = r.tier ? tiers[tierOf(r.tier)] : null;
  const initial = (r.display_name || r.handle || '?').trim().charAt(0).toUpperCase();
  return (
    <View style={styles.post}>
      <Pressable style={styles.head} onPress={onWall}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.headLeft}>
          <Text style={styles.who} numberOfLines={1}>
            {r.display_name || `@${r.handle}`}
          </Text>
          <Text style={styles.sub}>
            No. {String(r.seq).padStart(3, '0')} · {ago(r.created_at)}
          </Text>
        </View>
        {tier && (
          <Text style={[styles.verdict, { color: tier.color }]}>
            {r.score}% · {tier.label}
          </Text>
        )}
      </Pressable>

      <Pressable onPress={onOpen}>
        <View style={styles.diptych}>
          <Image source={r.photoUrl} style={styles.half} contentFit="cover" transition={150} cachePolicy="memory-disk" />
          <View style={styles.seam} />
          <Image source={r.artwork_url ?? undefined} style={styles.half} contentFit="cover" transition={150} cachePolicy="memory-disk" />
        </View>
      </Pressable>

      <View style={styles.label}>
        <Text style={styles.labelTitle} numberOfLines={1}>
          After {r.artwork_artist || 'an unknown hand'}
        </Text>
        <Text style={styles.labelLine} numberOfLines={2}>
          {r.artwork_title}
        </Text>
      </View>

      {!!r.caption && <Text style={styles.caption}>“{r.caption}”</Text>}

      <View style={styles.actions}>
        <Pressable onPress={onStroke} hitSlop={8} style={styles.action}>
          <View style={[styles.strokeMark, r.reacted && styles.strokeMarkOn]} />
          <Text style={[styles.actionText, r.reacted && styles.actionTextOn]}>
            {r.strokes} {r.strokes === 1 ? 'brushstroke' : 'brushstrokes'}
          </Text>
        </Pressable>
        <Pressable onPress={onOpen} hitSlop={8} style={styles.action}>
          <View style={styles.noteMark} />
          <Text style={styles.actionText}>{r.notes}</Text>
        </Pressable>
        {!r.mine && (
          <Pressable onPress={onFollow} hitSlop={8} style={styles.followPill}>
            <Text style={[styles.actionMicro, r.following && styles.actionTextOn]}>
              {r.following ? 'FOLLOWING' : 'FOLLOW'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  list: { padding: space.x5, gap: space.x4, backgroundColor: "#ff00ff" },

  post: {
    backgroundColor: gallery.surface,
    borderWidth: 1,
    borderColor: '#E3DCD1',
    borderRadius: radius.sm,
    padding: 15,
    gap: space.x3,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.x3 },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 13, color: plaster.p600 },
  headLeft: { flex: 1, gap: 1 },
  who: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: gallery.ink },
  sub: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },
  verdict: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, marginTop: 3 },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.63,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
  },
  half: { flex: 1, backgroundColor: gallery.raised },
  seam: { width: seam, backgroundColor: plaster.p900 },

  label: { gap: 2 },
  labelTitle: {
    fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26,
    letterSpacing: -0.2, color: gallery.ink,
  },
  labelLine: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: plaster.p600 },

  caption: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: gallery.ink },

  actions: { flexDirection: 'row', alignItems: 'center', gap: space.x5, marginTop: space.x1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  strokeMark: {
    width: 16, height: 3, borderRadius: 1.5,
    backgroundColor: plaster.p400, transform: [{ rotate: '-28deg' }],
  },
  strokeMarkOn: { backgroundColor: pigment.vermilion },
  noteMark: {
    width: 14, height: 11, borderRadius: 3, borderWidth: 1.5, borderColor: plaster.p600,
  },
  followPill: { marginLeft: 'auto' },
  actionText: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: gallery.ink },
  actionMicro: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },
  actionTextOn: { color: pigment.vermilion },

  lockPlate: {
    width: 120, height: 80, borderWidth: 1, borderStyle: 'dashed',
    borderColor: gallery.inkFaint, borderRadius: radius.sm, marginBottom: space.x2,
  },
  lockCta: {
    marginTop: space.x3, backgroundColor: pigment.vermilion, borderRadius: radius.md,
    paddingHorizontal: space.x6, paddingVertical: space.x4,
  },
  lockCtaText: { ...T.micro, color: gallery.bg },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});