/**
 * PENDANT — screens/Nav.tsx
 * S4's tab bar with the drawn icons: a framed picture, a lens, a bell, a grid.
 * All plain Views — the shapes are simple enough that an SVG dependency would
 * cost more than it saves.
 *
 * The shutter is the only coloured thing on the bar, and it goes dead when the
 * window is spent or closed rather than lying about being available.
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
  const c = on ? gallery.ink : gallery.inkFaint;

  return (
    <Pressable style={styles.item} onPress={() => onTab(tab)} hitSlop={6}>
      <View style={[styles.tick, on && styles.tickOn]} />
      <View style={styles.glyphSlot}>
        {tab === 'feed' && <FrameGlyph c={c} />}
        {tab === 'discover' && <LensGlyph c={c} />}
        {tab === 'activity' && <BellGlyph c={c} />}
        {tab === 'you' && <GridGlyph c={c} />}
        {dot && <View style={styles.dot} />}
      </View>
      <Text style={[styles.label, on && styles.labelOn]}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

/* ---------------------------------------------------------------- glyphs */

function FrameGlyph({ c }: { c: string }) {
  return (
    <View style={[g.frame, { borderColor: c }]}>
      <View style={[g.frameInner, { backgroundColor: c }]} />
    </View>
  );
}

function LensGlyph({ c }: { c: string }) {
  return (
    <View style={[g.lens, { borderColor: c }]}>
      <View style={[g.lensPupil, { backgroundColor: c }]} />
    </View>
  );
}

function BellGlyph({ c }: { c: string }) {
  return (
    <View style={g.bellWrap}>
      <View style={[g.bellDome, { borderColor: c }]} />
      <View style={[g.bellBar, { backgroundColor: c }]} />
      <View style={[g.bellClapper, { backgroundColor: c }]} />
    </View>
  );
}

function GridGlyph({ c }: { c: string }) {
  return (
    <View style={g.grid}>
      {[0, 1, 2, 3].map((n) => (
        <View key={n} style={[g.gridCell, { backgroundColor: c }]} />
      ))}
    </View>
  );
}

const g = StyleSheet.create({
  frame: {
    width: 20,
    height: 16,
    borderWidth: 1.5,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  frameInner: { width: 10, height: 6, borderRadius: 1 },

  lens: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lensPupil: { width: 5, height: 5, borderRadius: 3 },

  bellWrap: { width: 20, height: 18, alignItems: 'center', justifyContent: 'flex-start' },
  bellDome: {
    width: 14,
    height: 12,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  bellBar: { width: 19, height: 1.5, borderRadius: 1 },
  bellClapper: { width: 4, height: 4, borderRadius: 2, marginTop: 1.5 },

  grid: { width: 17, height: 17, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  gridCell: { width: 7, height: 7, borderRadius: 1 },
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: gallery.line,
    backgroundColor: gallery.bg,
    paddingTop: space.x2,
    paddingBottom: space.x3,
  },

  item: { flex: 1, alignItems: 'center', gap: 5 },
  tick: { width: 16, height: 2, backgroundColor: 'transparent' },
  tickOn: { backgroundColor: gallery.ink },

  glyphSlot: { height: 20, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: -1,
    right: -4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: pigment.vermilion,
  },

  label: { ...T.micro, fontSize: 9, lineHeight: 12, color: gallery.inkFaint },
  labelOn: { color: gallery.ink },

  shutterSlot: { width: 76, alignItems: 'center', marginTop: -20 },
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