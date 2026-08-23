/**
 * PENDANT — screens/Caption.tsx
 * S3.07, trimmed to what exists. Caption plus audience, shown after the
 * reveal and before the write. Private is the default and stays the default —
 * a wall goes public one pendant at a time, deliberately.
 */

import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
    ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { gallery, pigment, radius, seam, space, type as T } from '../theme';
import { artworkImageUri, Reveal } from '../lib/match';

export type Audience = 'private' | 'public';

export default function Caption({
  photoUri,
  reveal,
  handle,
  onHang,
  onBack,
}: {
  photoUri: string;
  reveal: Reveal;
  handle: string | null;
  onHang: (caption: string, audience: Audience) => void;
  onBack: () => void;
}) {
  const [caption, setCaption] = useState('');
  const [audience, setAudience] = useState<Audience>('private');
  const [going, setGoing] = useState(false);

  const submit = () => {
    if (going) return;
    setGoing(true);
    onHang(caption.trim(), audience);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>

          <Text style={styles.h1}>Hang it</Text>

          <View style={styles.diptych}>
            <Image source={{ uri: photoUri }} style={styles.half} contentFit="cover" />
            <View style={styles.seam} />
            <Image
              source={{ uri: artworkImageUri(reveal) }}
              style={styles.half}
              contentFit="cover"
            />
          </View>

          <Text style={styles.willHang}>
            WILL HANG AS: AFTER {(reveal.artist || 'UNKNOWN').toUpperCase()}
          </Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>CAPTION</Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="Say something — or let the pair speak."
              placeholderTextColor={gallery.inkFaint}
              multiline
              maxLength={140}
              style={styles.input}
            />
            <Text style={styles.counter}>{140 - caption.length}</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>WHO SEES IT</Text>
            <View style={styles.toggle}>
              <Pressable
                onPress={() => setAudience('private')}
                style={[styles.seg, audience === 'private' && styles.segOn]}
              >
                <Text style={[styles.segText, audience === 'private' && styles.segTextOn]}>
                  Only me
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setAudience('public')}
                style={[styles.seg, audience === 'public' && styles.segOn]}
              >
                <Text style={[styles.segText, audience === 'public' && styles.segTextOn]}>
                  Anyone
                </Text>
              </Pressable>
            </View>
            <Text style={styles.note}>
              {audience === 'private'
                ? 'It hangs on your wall alone. Nobody else can see it.'
                : `Anyone with an account can find it at @${handle ?? 'your handle'}. You can make it private again later.`}
            </Text>
          </View>

          <Pressable
            onPress={submit}
            disabled={going}
            style={({ pressed }) => [styles.cta, (pressed || going) && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaText}>HANG IT ON THE WALL</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  flex: { flex: 1 },
  scroll: { padding: space.x5, paddingBottom: space.x9, gap: space.x4 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  h1: { ...T.display, color: gallery.ink },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 3 / 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, height: '100%' },
  seam: { width: seam, backgroundColor: gallery.bg },

  willHang: { ...T.micro, color: gallery.inkFaint },

  field: { gap: space.x2 },
  fieldLabel: { ...T.micro, color: gallery.inkFaint },
  input: {
    ...T.bodySm,
    color: gallery.ink,
    backgroundColor: gallery.raised,
    borderRadius: radius.md,
    padding: space.x4,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  counter: { ...T.micro, color: gallery.inkFaint, textAlign: 'right' },

  toggle: {
    flexDirection: 'row',
    backgroundColor: gallery.raised,
    borderRadius: radius.md,
    padding: 3,
  },
  seg: { flex: 1, alignItems: 'center', paddingVertical: space.x3, borderRadius: radius.sm },
  segOn: { backgroundColor: gallery.ink },
  segText: { ...T.bodySm, color: gallery.inkMuted },
  segTextOn: { color: gallery.bg },

  note: { ...T.micro, color: gallery.inkFaint },

  cta: {
    marginTop: space.x3,
    backgroundColor: gallery.ink,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.micro, color: gallery.bg },
});