/**
 * PENDANT — screens/Activity.tsx
 * S6.03, minus the social graph. Only two things happen to your pendants:
 * someone leaves a brushstroke, or someone leaves a note.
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

import { gallery, pigment, space, type as T } from '../theme';
import { activity, ActivityRow } from '../lib/social';

const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'NOW';
  if (m < 60) return `${m} MIN`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} HR` : `${Math.round(h / 24)} D`;
};

export default function Activity({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const [rows, setRows] = useState<ActivityRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setError(null);
    activity()
      .then(setRows)
      .catch((e) => setError(e?.message ?? 'NOTHING ANSWERS'))
      .finally(() => setRefreshing(false));
  }, []);

  useEffect(load, [load]);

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
        <Text style={styles.micro}>NOTHING HAS HAPPENED YET</Text>
        <Text style={styles.microFaint}>HANG SOMETHING PUBLICLY AND WAIT</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={rows!}
      keyExtractor={(r, i) => `${r.kind}-${r.pendant_id}-${r.created_at}-${i}`}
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
        <Pressable style={styles.row} onPress={() => onOpenPost(item.pendant_id)}>
          <View style={styles.markCol}>
            {item.kind === 'stroke' ? (
              <View style={styles.strokeMark} />
            ) : (
              <View style={styles.noteMark} />
            )}
          </View>
          <View style={styles.body}>
            <Text style={styles.line}>
              <Text style={styles.who}>{item.actor_name || `@${item.actor_handle}`}</Text>
              {item.kind === 'stroke'
                ? ` left a brushstroke on No. ${String(item.pendant_seq).padStart(3, '0')}`
                : `: “${item.body}”`}
            </Text>
          </View>
          <Text style={styles.ago}>{ago(item.created_at)}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  list: { padding: space.x5, gap: space.x5 },

  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.x3 },
  markCol: { width: 18, paddingTop: 6, alignItems: 'center' },
  strokeMark: {
    width: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: pigment.vermilion,
    transform: [{ rotate: '-20deg' }],
  },
  noteMark: {
    width: 12,
    height: 10,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: gallery.inkFaint,
  },

  body: { flex: 1 },
  line: { ...T.bodySm, color: gallery.inkMuted },
  who: { color: gallery.ink },
  ago: { ...T.micro, color: gallery.inkFaint, paddingTop: 4 },

  micro: { ...T.micro, color: gallery.inkMuted },
  microFaint: { ...T.micro, color: gallery.inkFaint },
  underline: { textDecorationLine: 'underline', color: gallery.ink },
});