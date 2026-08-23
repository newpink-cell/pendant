import React, { useState } from 'react';
import {
  ActivityIndicator,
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

import { darkroom, pigment, radius, space, type as T } from '../theme';
import { claimWall, returnToWall } from '../lib/auth';

export default function Claim({ onEntered }: { onEntered: () => void }) {
  const [mode, setMode] = useState<'claim' | 'return'>('claim');
  const [handle, setHandle] = useState('');
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const claiming = mode === 'claim';

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      if (claiming) await claimWall(handle, name, pass);
      else await returnToWall(handle, pass);
      onEntered();
    } catch (e: any) {
      setError(e?.message ?? 'SOMETHING BROKE IN THE DARK');
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.top}>
          <Text style={styles.wordmark}>PENDANT</Text>
          <Text style={styles.micro}>ONE EXPOSURE A DAY · ONE WALL PER SOUL</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>{claiming ? 'Claim your wall' : 'Return to your wall'}</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>HANDLE</Text>
            <TextInput
              value={handle}
              onChangeText={(v) => setHandle(v.toLowerCase())}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              placeholder="lowercase_only"
              placeholderTextColor={darkroom.inkFaint}
              style={styles.input}
            />
          </View>

          {claiming && (
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>NAME ON THE WALL LABEL</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                autoCorrect={false}
                maxLength={40}
                placeholder="optional — defaults to handle"
                placeholderTextColor={darkroom.inkFaint}
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>PASSPHRASE</Text>
            <TextInput
              value={pass}
              onChangeText={setPass}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              placeholder="8 characters or more"
              placeholderTextColor={darkroom.inkFaint}
              style={styles.input}
              onSubmitEditing={submit}
            />
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            onPress={submit}
            disabled={busy}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          >
            {busy ? (
              <ActivityIndicator color={darkroom.ink} />
            ) : (
              <Text style={styles.ctaText}>{claiming ? 'CLAIM IT' : 'RETURN'}</Text>
            )}
          </Pressable>

          {claiming && (
            <Text style={styles.warning}>
              THERE IS NO RESET AND NO RECOVERY.{'\n'}THE PASSPHRASE IS THE WALL.
            </Text>
          )}
        </View>

        <View style={styles.foot}>
          <Pressable
            onPress={() => {
              setMode(claiming ? 'return' : 'claim');
              setError(null);
            }}
          >
            <Text style={styles.switch}>
              {claiming ? 'ALREADY HAVE A WALL? RETURN' : 'NO WALL YET? CLAIM ONE'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  flex: { flex: 1 },

  top: { alignItems: 'center', paddingTop: space.x9, gap: space.x2 },
  wordmark: { ...T.wordmark, color: darkroom.ink },
  micro: { ...T.micro, color: darkroom.inkMuted },

  form: { flex: 1, justifyContent: 'center', paddingHorizontal: space.x6, gap: space.x4 },
  title: { ...T.title, color: darkroom.ink, marginBottom: space.x2 },

  field: { gap: space.x2 },
  fieldLabel: { ...T.micro, color: darkroom.inkMuted },
  input: {
    ...T.mono,
    fontSize: 16,
    lineHeight: 22,
    color: darkroom.ink,
    backgroundColor: darkroom.surface,
    borderWidth: 1,
    borderColor: darkroom.hairline,
    borderRadius: radius.md,
    paddingHorizontal: space.x4,
    paddingVertical: space.x3,
  },

  error: { ...T.micro, color: pigment.vermilion },

  cta: {
    marginTop: space.x2,
    backgroundColor: pigment.vermilion,
    borderRadius: radius.md,
    alignItems: 'center',
    paddingVertical: space.x4,
  },
  ctaText: { ...T.monoLg, color: darkroom.ink },

  warning: { ...T.micro, color: darkroom.inkFaint, textAlign: 'center', marginTop: space.x2 },

  foot: { alignItems: 'center', paddingBottom: space.x8 },
  switch: { ...T.micro, color: darkroom.inkMuted, textDecorationLine: 'underline' },
});