/**
 * PENDANT — screens/Feed.tsx
 * S4.01. Public hangs, newest first. Not an infinite scroll and not
 * algorithmic — everyone shot the same window, so this is closer to a day's
 * contact sheet than a feed.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';

import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';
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
      renderItem={({ item }) => (
        <Post
          r={item}
          onOpen={() => onOpenPost(item.id)}
          onWall={() => onOpenWall(item.handle)}
          onStroke={() => stroke(item)}
          onFollow={() => followRow(item)}
        />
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
  return (
    <View style={styles.post}>
      <Pressable style={styles.head} onPress={onWall}>
        <View style={styles.headLeft}>
          <Text style={styles.who}>{r.display_name || `@${r.handle}`}</Text>
          <Text style={styles.sub}>
            No. {String(r.seq).padStart(3, '0')} · {ago(r.created_at)}
          </Text>
        </View>
        {tier && (
          <Text style={[styles.verdict, { color: tier.color }]}>
            {r.score} · {tier.label}
          </Text>
        )}
      </Pressable>

      <Pressable onPress={onOpen}>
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
      </Pressable>

      <View style={styles.label}>
        <Text style={styles.labelTitle} numberOfLines={1}>
          After {r.artwork_artist || 'unknown hand'}
        </Text>
        <Text style={styles.labelLine} numberOfLines={1}>
          {r.artwork_title}
        </Text>
      </View>

      {!!r.caption && <Text style={styles.caption}>“{r.caption}”</Text>}

      <View style={styles.actions}>
        <Pressable onPress={onStroke} hitSlop={8} style={styles.action}>
          <View style={[styles.strokeMark, r.reacted && styles.strokeMarkOn]} />
          <Text style={[styles.actionText, r.reacted && styles.actionTextOn]}>
            {r.strokes} {r.strokes === 1 ? 'BRUSHSTROKE' : 'BRUSHSTROKES'}
          </Text>
        </Pressable>
        <Pressable onPress={onOpen} hitSlop={8}>
          <Text style={styles.actionText}>
            {r.notes} {r.notes === 1 ? 'NOTE' : 'NOTES'}
          </Text>
        </Pressable>
        {!r.mine && (
          <Pressable onPress={onFollow} hitSlop={8} style={styles.followPill}>
            <Text style={[styles.actionText, r.following && styles.actionTextOn]}>
              {r.following ? 'FOLLOWING' : 'FOLLOW'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  list: { padding: space.x5, gap: space.x8 },

  post: { gap: space.x3 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headLeft: { gap: 2 },
  who: { ...T.label, color: gallery.ink },
  sub: { ...T.micro, color: gallery.inkFaint },
  verdict: { ...T.micro },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.6,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, backgroundColor: gallery.raised },

  label: { gap: 1 },
  labelTitle: { ...T.bodySm, color: gallery.ink },
  labelLine: { ...T.micro, color: gallery.inkFaint },

  caption: { ...T.bodySm, color: gallery.inkMuted },

  actions: { flexDirection: 'row', alignItems: 'center', gap: space.x5 },
  action: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  strokeMark: {
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: gallery.inkFaint,
    transform: [{ rotate: '-20deg' }],
  },
  strokeMarkOn: { backgroundColor: pigment.vermilion },
  followPill: { marginLeft: 'auto' },
  actionText: { ...T.micro, color: gallery.inkFaint },
  actionTextOn: { color: pigment.vermilion },

  lockPlate: {
    width: 120,
    height: 80,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: gallery.inkFaint,
    borderRadius: radius.sm,
    marginBottom: space.x2,
  },
  lockCta: {
    marginTop: space.x3,
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    paddingHorizontal: space.x6,
    paddingVertical: space.x4,
  },
  lockCtaText: { ...T.micro, color: gallery.bg },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});