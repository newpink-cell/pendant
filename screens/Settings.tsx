/**
 * PENDANT — screens/Settings.tsx
 * S7.03, trimmed to what actually exists. No email, no password reset, no
 * audience control, no account deletion — pendants have no delete policy and
 * the passphrase has no recovery path. The screen says both out loud rather
 * than offering controls that would lie.
 */

import React from 'react';
import {
  Alert,
  Pressable,
    ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { gallery, pigment, radius, space, type as T } from '../theme';
import { Profile, signOut } from '../lib/auth';

export default function Settings({
  profile,
  corpusCount,
  hung,
  burned,
  onBack,
}: {
  profile: Profile | null;
  corpusCount: number | null;
  hung: number;
  burned: number;
  onBack: () => void;
}) {
  const confirmSignOut = () =>
    Alert.alert(
      'Sign out?',
      'You will need your handle and passphrase to return. There is no reset.',
      [
        { text: 'Stay', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
      ],
    );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onBack} hitSlop={16} style={styles.backHit}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.h1}>Settings</Text>

        <Text style={styles.section}>THE ARTIST OF RECORD</Text>
        <View style={styles.card}>
          <Row k="Name on the label" v={profile?.display_name ?? '—'} />
          <View style={styles.rule} />
          <Row k="Handle" v={profile ? `@${profile.handle}` : '—'} />
        </View>

        <Text style={styles.section}>THE WALL</Text>
        <View style={styles.card}>
          <Row k="Hung" v={String(hung)} />
          <View style={styles.rule} />
          <Row k="Burned" v={String(burned)} />
          <View style={styles.rule} />
          <Row k="Current streak" v={profile ? `${profile.streak} days` : '—'} />
          <View style={styles.rule} />
          <Row k="Longest streak" v={profile ? `${profile.longest} days` : '—'} />
        </View>

        <Text style={styles.section}>THE CORPUS</Text>
        <View style={styles.card}>
          <Row
            k="Public-domain works"
            v={corpusCount == null ? '—' : corpusCount.toLocaleString()}
          />
          <View style={styles.rule} />
          <Row k="Source" v="The Metropolitan Museum of Art" />
        </View>

        <Text style={styles.section}>THE RULES</Text>
        <View style={styles.card}>
          <Text style={styles.plain}>
            One exposure per window. No retakes. What you hang stays hung, what you burn stays
            burned — nothing on the wall can be edited or removed.
          </Text>
          <View style={styles.rule} />
          <Text style={styles.plain}>
            There is no passphrase reset and no recovery. Your handle and passphrase are the only
            way back to this wall, from any device.
          </Text>
        </View>

        <Pressable
          onPress={confirmSignOut}
          style={({ pressed }) => [styles.signOut, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.signOutText}>SIGN OUT</Text>
        </Pressable>

        <Text style={styles.colophon}>PENDANT · ONE EXPOSURE A DAY</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowKey}>{k}</Text>
      <Text style={styles.rowVal}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  scroll: { padding: space.x5, paddingBottom: space.x9, gap: space.x3 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  h1: { ...T.display, color: gallery.ink, marginBottom: space.x2 },

  section: { ...T.micro, color: gallery.inkFaint, marginTop: space.x3 },
  card: {
    backgroundColor: gallery.raised,
    borderRadius: radius.md,
    paddingHorizontal: space.x4,
    paddingVertical: space.x2,
  },

  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.x3, gap: space.x3 },
  rowKey: { ...T.bodySm, color: gallery.ink, flexShrink: 1 },
  rowVal: { ...T.mono, color: gallery.inkMuted },

  plain: { ...T.bodySm, color: gallery.inkMuted, paddingVertical: space.x3 },
  rule: { height: 1, backgroundColor: gallery.line },

  signOut: {
    marginTop: space.x5,
    borderWidth: 1,
    borderColor: pigment.vermilion,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  signOutText: { ...T.micro, color: pigment.vermilion },

  colophon: { ...T.micro, color: gallery.inkFaint, textAlign: 'center', marginTop: space.x5 },
});