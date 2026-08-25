/**
 * PENDANT — screens/RevealScreen.tsx (drop 4)
 * The pair, in the darkroom. Axis bars moved to the Why screen.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { darkroom, fonts, plaster, radius, seam, space, tierOf, tiers, pigment } from '../theme';
import { artworkImageUri, Reveal } from '../lib/match';

export default function RevealScreen({
  photoUri,
  reveal,
  onDecide,
  onWhy,
}: {
  photoUri: string;
  reveal: Reveal;
  onDecide: (status: 'hung' | 'burned') => void;
  onWhy?: () => void;
}) {
  const tier = tiers[tierOf(reveal.tier)];
  const [decided, setDecided] = useState(false);
  const [why, setWhy] = useState(false);
  const sheet = useRef(new Animated.Value(0)).current;

  const openWhy = () => {
    setWhy(true);
    Animated.timing(sheet, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  const closeWhy = () => {
    Animated.timing(sheet, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setWhy(false));
  };

  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 460,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  const rise = enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  const decide = (status: 'hung' | 'burned') => {
    if (decided) return;
    setDecided(true);
    onDecide(status);
  };

  const acc = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: enter, transform: [{ translateY: rise }] }}>
          <Text style={styles.acc}>PENDANT · ACC. {acc}</Text>
          <Text style={styles.headline}>After {reveal.artist || 'an unknown hand'}.</Text>

          <View style={styles.diptychWrap}>
            <View style={styles.diptych}>
              <Image source={{ uri: photoUri }} style={styles.half} contentFit="cover" transition={280} cachePolicy="memory-disk" />
              <View style={styles.seam} />
              <Image source={{ uri: artworkImageUri(reveal) }} style={styles.half} contentFit="cover" transition={280} cachePolicy="memory-disk" />
            </View>
            <View style={[styles.chip, { backgroundColor: tier.color }]}>
              <Text style={[styles.chipText, { color: tier.onColor }]}>
                {reveal.score}% MATCH · {tier.label}
              </Text>
            </View>
          </View>

          <View style={styles.label}>
            <Text style={styles.labelArtist}>{reveal.artist || 'Unknown artist'}</Text>
            <Text style={styles.labelTitle}>
              {reveal.title}
              {reveal.date_display ? `, ${reveal.date_display}` : ''}
            </Text>
            {!!reveal.medium && <Text style={styles.labelMedium}>{reveal.medium}</Text>}
            <Text style={styles.labelMuseum}>{reveal.museum}</Text>
          </View>

          <Text style={styles.why}>{reveal.why}</Text>

          <Pressable onPress={openWhy} hitSlop={10}>
            <Text style={styles.helper}>Why this pair?</Text>
          </Pressable>

          <Pressable
            onPress={() => decide('hung')}
            disabled={decided}
            style={({ pressed }) => [styles.primary, (pressed || decided) && { opacity: 0.85 }]}
          >
            <Text style={styles.primaryText}>Hang it on your wall</Text>
          </Pressable>


          <Pressable onPress={() => decide('burned')} disabled={decided} hitSlop={10}>
            <Text style={styles.burn}>Burn it — leave the day empty</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>

      <Modal visible={why} transparent animationType="none" onRequestClose={closeWhy}>
        <Pressable style={styles.scrim} onPress={closeWhy} />
        <Animated.View
          style={[
            styles.sheet,
            {
              opacity: sheet,
              transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }],
            },
          ]}
        >
          <View style={styles.grabber} />
          <Text style={styles.sheetTitle}>Why this pair</Text>
          <View style={styles.axes}>
            <Axis label="COMPOSITION" value={reveal.comp_score} color={tier.color} />
            <Axis label="PALETTE" value={reveal.palette_score} color={tier.color} />
            <Axis label="GESTURE" value={reveal.gesture_score} color={tier.color} />
          </View>
          <Text style={styles.sheetWhy}>{reveal.why}</Text>
          <Pressable onPress={closeWhy} style={styles.sheetClose} hitSlop={10}>
            <Text style={styles.sheetCloseText}>Close</Text>
          </Pressable>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

function Axis({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.axis}>
      <View style={styles.axisHead}>
        <Text style={styles.axisLabel}>{label}</Text>
        <Text style={styles.axisValue}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  scroll: { paddingHorizontal: space.x5, paddingTop: space.x5, paddingBottom: space.x9 },

  acc: {
    fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1,
    color: darkroom.inkFaint, textAlign: 'center',
  },
  headline: {
    fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 36, lineHeight: 40,
    letterSpacing: -1, color: darkroom.ink, textAlign: 'center', marginTop: space.x4,
  },

  diptychWrap: { marginTop: space.x6, alignItems: 'center' },
  diptych: {
    flexDirection: 'row', width: '100%', height: 280,
    borderWidth: 2, borderColor: darkroom.line, backgroundColor: plaster.p800, overflow: 'hidden',
  },
  half: { flex: 1, height: '100%' },
  seam: { width: seam, backgroundColor: darkroom.line },
  chip: {
    position: 'absolute', bottom: -17,
    paddingHorizontal: 14, paddingVertical: space.x2, borderRadius: 999,
  },
  chipText: { fontFamily: fonts.monoMed, fontSize: 13, lineHeight: 18, letterSpacing: 0.8 },

  label: { marginTop: space.x8, gap: 3 },
  labelArtist: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: darkroom.ink },
  labelTitle: {
    fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26,
    letterSpacing: -0.2, color: darkroom.ink,
  },
  labelMedium: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted },
  labelMuseum: {
    fontFamily: fonts.sansMed, fontSize: 11, lineHeight: 14, letterSpacing: 0.2,
    color: darkroom.inkFaint,
  },

  why: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted, marginTop: space.x5 },

  helper: {
    fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18,
    color: darkroom.inkMuted, textAlign: 'center', marginTop: space.x6,
  },

  primary: {
    height: 52, borderRadius: radius.md, backgroundColor: pigment.vermilion,
    alignItems: 'center', justifyContent: 'center', marginTop: space.x4,
  },
  primaryText: {
    fontFamily: fonts.sansSemi, fontSize: 15, lineHeight: 20, letterSpacing: -0.1, color: plaster.p50,
  },

  secondary: {
    height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: darkroom.hairline,
    alignItems: 'center', justifyContent: 'center', marginTop: space.x3,
  },
  secondaryText: {
    fontFamily: fonts.sansSemi, fontSize: 15, lineHeight: 20, letterSpacing: -0.1, color: darkroom.ink,
  },

  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: darkroom.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
    paddingHorizontal: space.x5, paddingTop: space.x3, paddingBottom: space.x8, gap: space.x5,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: darkroom.line },
  sheetTitle: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 28, color: darkroom.ink },
  axes: { gap: space.x4 },
  axis: { gap: space.x1 },
  axisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  axisLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: darkroom.inkFaint },
  axisValue: { fontFamily: fonts.monoMed, fontSize: 13, lineHeight: 18, color: darkroom.ink },
  track: { height: 6, backgroundColor: darkroom.line, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.sm },
  sheetWhy: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted },
  sheetClose: { alignItems: 'center' },
  sheetCloseText: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted },

  burn: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 18,
    color: darkroom.inkFaint, textAlign: 'center', marginTop: space.x5,
  },
});