/**
 * PENDANT — screens/Nav.tsx
 * S4's tab bar. Wall · Discover · shutter · Activity · You.
 *
 * The shutter sits in the middle and is the only coloured thing on the bar —
 * it goes dead once the window is spent or closed, which is the honest state
 * rather than a button that lies about being available.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { gallery, pigment, space, type as T } from '../theme';

export type Tab = 'feed' | 'discover' | 'activity' | 'you';

export default function Nav({
  active,
  live,
  unread,
  onTab,
  onShoot,
}: {
  active: Tab;
  live: boolean;
  unread: boolean;
  onTab: (t: Tab) => void;
  onShoot: () => void;
}) {
  return (
    <View style={styles.bar}>
      <Item label="Wall" tab="feed" active={active} onTab={onTab} />
      <Item label="Discover" tab="discover" active={active} onTab={onTab} />

      <View style={styles.shutterSlot}>
        <Pressable
          onPress={onShoot}
          disabled={!live}
          style={({ pressed }) => [
            styles.shutter,
            !live && styles.shutterDead,
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={[styles.shutterCore, !live && styles.shutterCoreDead]} />
        </Pressable>
      </View>

      <Item label="Activity" tab="activity" active={active} onTab={onTab} dot={unread} />
      <Item label="You" tab="you" active={active} onTab={onTab} />
    </View>
  );
}

function Item({
  label,
  tab,
  active,
  onTab,
  dot,
}: {
  label: string;
  tab: Tab;
  active: Tab;
  onTab: (t: Tab) => void;
  dot?: boolean;
}) {
  const on = active === tab;
  return (
    <Pressable style={styles.item} onPress={() => onTab(tab)} hitSlop={6}>
      <View style={[styles.tick, on && styles.tickOn]} />
      <View style={styles.labelRow}>
        <Text style={[styles.label, on && styles.labelOn]}>{label.toUpperCase()}</Text>
        {dot && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: gallery.line,
    backgroundColor: gallery.bg,
    paddingTop: space.x3,
    paddingBottom: space.x2,
  },

  item: { flex: 1, alignItems: 'center', gap: space.x2 },
  tick: { width: 16, height: 2, backgroundColor: 'transparent' },
  tickOn: { backgroundColor: gallery.ink },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { ...T.micro, color: gallery.inkFaint },
  labelOn: { color: gallery.ink },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: pigment.vermilion },

  shutterSlot: { width: 76, alignItems: 'center', marginTop: -18 },
  shutter: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: pigment.vermilion,
    backgroundColor: gallery.bg,
  },
  shutterDead: { borderColor: gallery.line },
  shutterCore: { width: 34, height: 34, borderRadius: 17, backgroundColor: pigment.vermilion },
  shutterCoreDead: { backgroundColor: gallery.line },
});