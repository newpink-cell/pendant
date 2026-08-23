/**
 * PENDANT — screens/Gallery.tsx
 * The merged module: FOLLOWING and DISCOVER as two segments of one page.
 * Following is the feed of walls you follow; Discover is the recent public
 * hangs plus handle search. No back link — this lives inside the pager.
 */

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { gallery, space, type as T } from '../theme';
import Feed from './Feed';
import Discover from './Discover';

export default function Gallery({
  locked,
  windowOpen,
  onShoot,
  onOpenPost,
  onOpenWall,
}: {
  locked: boolean;
  windowOpen: boolean;
  onShoot: () => void;
  onOpenPost: (id: string) => void;
  onOpenWall: (handle: string) => void;
}) {
  const [seg, setSeg] = useState<'following' | 'discover'>('discover');

  return (
    <View style={styles.root}>
      <View style={styles.segRow}>
        <Seg label="FOLLOWING" on={seg === 'following'} onPress={() => setSeg('following')} />
        <Seg label="DISCOVER" on={seg === 'discover'} onPress={() => setSeg('discover')} />
      </View>

      {seg === 'following' ? (
        <Feed
          mode="following"
          locked={locked}
          windowOpen={windowOpen}
          onShoot={onShoot}
          onOpenPost={onOpenPost}
          onOpenWall={onOpenWall}
        />
      ) : (
        <Discover onOpenWall={onOpenWall} />
      )}
    </View>
  );
}

function Seg({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.seg} hitSlop={8}>
      <Text style={[styles.segText, on && styles.segTextOn]}>{label}</Text>
      <View style={[styles.segTick, on && styles.segTickOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },

  segRow: {
    flexDirection: 'row',
    gap: space.x6,
    paddingHorizontal: space.x5,
    paddingTop: space.x4,
    paddingBottom: space.x3,
    borderBottomWidth: 1,
    borderBottomColor: gallery.line,
  },
  seg: { gap: 6 },
  segText: { ...T.micro, color: gallery.inkFaint },
  segTextOn: { color: gallery.ink },
  segTick: { height: 2, backgroundColor: 'transparent' },
  segTickOn: { backgroundColor: gallery.ink },
});