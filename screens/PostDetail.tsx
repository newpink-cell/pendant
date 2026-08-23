/**
 * PENDANT — screens/PostDetail.tsx
 * S4.02. Someone else's pair, full size, with the notes left under it.
 * "Leave a note under the frame" rather than "comment" — the museum voice
 * holds all the way down.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';
import {
  addNote,
  deleteNote,
  feed,
  fetchNotes,
  FeedRow,
  Note,
  toggleStroke,
} from '../lib/social';

const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'NOW';
  if (m < 60) return `${m} MIN`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} HR` : `${Math.round(h / 24)} D`;
};

export default function PostDetail({
  id,
  onBack,
  onOpenWall,
}: {
  id: string;
  onBack: () => void;
  onOpenWall: (handle: string) => void;
}) {
  const [p, setP] = useState<FeedRow | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([feed(50), fetchNotes(id)])
      .then(([rows, ns]) => {
        setP(rows.find((r) => r.id === id) ?? null);
        setNotes(ns);
      })
      .catch((e) => setError(e?.message ?? 'THIS PAIR IS UNREACHABLE'));
  }, [id]);

  useEffect(load, [load]);

  const stroke = async () => {
    if (!p) return;
    const next = !p.reacted;
    setP({ ...p, reacted: next, strokes: p.strokes + (next ? 1 : -1) });
    try {
      await toggleStroke(p.id, next);
    } catch {
      load();
    }
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || busy) return;
    setBusy(true);
    try {
      await addNote(id, body);
      setDraft('');
      setNotes(await fetchNotes(id));
    } catch (e: any) {
      setError((e?.message ?? 'THE NOTE DID NOT STICK').toUpperCase());
    } finally {
      setBusy(false);
    }
  };

  const remove = async (nid: string) => {
    try {
      await deleteNote(nid);
      setNotes((cur) => cur.filter((n) => n.id !== nid));
    } catch {
      load();
    }
  };

  if (!p) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.center}>
          {error ? (
            <>
              <Text style={[styles.micro, { color: pigment.vermilion }]}>{error}</Text>
              <Pressable onPress={onBack}>
                <Text style={[styles.micro, styles.underline]}>BACK</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator color={gallery.inkMuted} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  const tier = p.tier ? tiers[tierOf(p.tier)] : null;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={notes}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View style={styles.header}>
              <Pressable onPress={onBack} hitSlop={8}>
                <Text style={styles.back}>← Back</Text>
              </Pressable>

              <Pressable onPress={() => onOpenWall(p.handle)}>
                <Text style={styles.who}>{p.display_name || `@${p.handle}`}</Text>
                <Text style={styles.sub}>
                  PENDANT No. {String(p.seq).padStart(3, '0')} · {ago(p.created_at)} AGO
                </Text>
              </Pressable>

              <View style={styles.diptych}>
                <Image source={p.photoUrl} style={styles.half} contentFit="cover" />
                <View style={{ width: seam, backgroundColor: gallery.bg }} />
                <Image source={p.artwork_url ?? undefined} style={styles.half} contentFit="cover" />
              </View>

              <View style={styles.label}>
                <Text style={styles.labelTitle}>After {p.artwork_artist || 'unknown hand'}</Text>
                <Text style={styles.labelLine}>{p.artwork_title}</Text>
                {tier && (
                  <Text style={[styles.verdict, { color: tier.color }]}>
                    {p.score} · {tier.label}
                  </Text>
                )}
              </View>

              {!!p.caption && <Text style={styles.caption}>“{p.caption}”</Text>}

              <Pressable onPress={stroke} style={styles.strokeRow} hitSlop={8}>
                <View style={[styles.strokeMark, p.reacted && styles.strokeMarkOn]} />
                <Text style={[styles.actionText, p.reacted && styles.actionTextOn]}>
                  {p.strokes} {p.strokes === 1 ? 'BRUSHSTROKE' : 'BRUSHSTROKES'}
                </Text>
              </Pressable>

              <View style={styles.rule} />
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onLongPress={() => item.mine && remove(item.id)}
              delayLongPress={400}
              style={styles.note}
            >
              <View style={styles.noteHead}>
                <Text style={styles.noteWho}>{item.display_name || `@${item.handle}`}</Text>
                <Text style={styles.noteAgo}>{ago(item.created_at)}</Text>
              </View>
              <Text style={styles.noteBody}>{item.body}</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.empty}>NO NOTES UNDER THIS FRAME YET</Text>}
        />

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Leave a note under the frame…"
            placeholderTextColor={gallery.inkFaint}
            maxLength={280}
            style={styles.input}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <Pressable onPress={send} disabled={busy || !draft.trim()} hitSlop={8}>
            <Text style={[styles.send, !draft.trim() && { color: gallery.inkFaint }]}>SEND</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gallery.bg },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },

  list: { padding: space.x5, paddingBottom: space.x6, gap: space.x4 },
  header: { gap: space.x3, marginBottom: space.x2 },

  backHit: { alignSelf: 'flex-start', paddingVertical: 10, paddingRight: 24 },
  back: { ...T.mono, fontSize: 14, lineHeight: 18, color: gallery.ink },
  who: { ...T.label, color: gallery.ink },
  sub: { ...T.micro, color: gallery.inkFaint },

  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.6,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, backgroundColor: gallery.raised },

  label: { gap: 2 },
  labelTitle: { ...T.title, fontSize: 20, lineHeight: 24, color: gallery.ink },
  labelLine: { ...T.bodySm, color: gallery.inkMuted },
  verdict: { ...T.micro, marginTop: space.x1 },

  caption: { ...T.bodySm, color: gallery.inkMuted },

  strokeRow: { flexDirection: 'row', alignItems: 'center', gap: space.x2 },
  strokeMark: {
    width: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: gallery.inkFaint,
    transform: [{ rotate: '-20deg' }],
  },
  strokeMarkOn: { backgroundColor: pigment.vermilion },
  actionText: { ...T.micro, color: gallery.inkFaint },
  actionTextOn: { color: pigment.vermilion },

  rule: { height: 1, backgroundColor: gallery.line, marginTop: space.x2 },

  note: { gap: 2 },
  noteHead: { flexDirection: 'row', alignItems: 'baseline', gap: space.x2 },
  noteWho: { ...T.bodySm, color: gallery.ink },
  noteAgo: { ...T.micro, color: gallery.inkFaint },
  noteBody: { ...T.bodySm, color: gallery.inkMuted },

  empty: { ...T.micro, color: gallery.inkFaint, textAlign: 'center', paddingVertical: space.x5 },

  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.x3,
    paddingHorizontal: space.x5,
    paddingVertical: space.x3,
    borderTopWidth: 1,
    borderTopColor: gallery.line,
  },
  input: {
    ...T.bodySm,
    flex: 1,
    color: gallery.ink,
    backgroundColor: gallery.raised,
    borderRadius: radius.md,
    paddingHorizontal: space.x4,
    paddingVertical: space.x3,
  },
  send: { ...T.micro, color: gallery.ink },

  micro: { ...T.micro, color: gallery.inkMuted },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});