/**
 * PENDANT — App.tsx (drop 2)
 * Home (darkroom) → Viewfinder → Analysing → Reveal.
 * No navigation library yet: the daily loop is linear by design, and a
 * one-way state machine enforces "no going back" better than a stack would.
 */

import 'react-native-url-polyfill/auto';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFonts, InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';

import { darkroom, pigment, radius, space, type as T } from './theme';
import { corpusCount, Reveal } from './lib/match';
import Viewfinder from './screens/Viewfinder';
import Analysing from './screens/Analysing';
import RevealScreen from './screens/RevealScreen';

type Screen = 'home' | 'viewfinder' | 'analysing' | 'reveal';

/**
 * DEV STUB: the real window is assigned server-side (random ~4h slot, one per
 * day, written to `windows`). Until that cron exists, the window is always open
 * and closes four hours after the app starts.
 */
function useWindow() {
  const closesAt = useMemo(() => Date.now() + 4 * 60 * 60 * 1000, []);
  const [left, setLeft] = useState(closesAt - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(closesAt - Date.now()), 1000);
    return () => clearInterval(t);
  }, [closesAt]);
  const s = Math.max(0, Math.floor(left / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    open: s > 0,
    label: `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`,
  };
}

export default function App() {
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  });

  const [screen, setScreen] = useState<Screen>('home');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [spent, setSpent] = useState(false); // one exposure per session, for now
  const win = useWindow();

  useEffect(() => {
    corpusCount().then(setCount);
  }, []);

  const home = useCallback(() => {
    setScreen('home');
    setPhotoUri(null);
    setReveal(null);
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={darkroom.inkMuted} />
      </View>
    );
  }

  if (screen === 'viewfinder') {
    return (
      <Viewfinder
        onCancel={home}
        onCaptured={(uri) => {
          setPhotoUri(uri);
          setSpent(true);
          setScreen('analysing');
        }}
      />
    );
  }

  if (screen === 'analysing' && photoUri) {
    return (
      <Analysing
        photoUri={photoUri}
        corpusSize={count}
        onDone={(r) => {
          setReveal(r);
          setScreen('reveal');
        }}
        onError={home}
      />
    );
  }

  if (screen === 'reveal' && photoUri && reveal) {
    return <RevealScreen photoUri={photoUri} reveal={reveal} onFinish={home} />;
  }

  return <Home window={win} count={count} spent={spent} onShoot={() => setScreen('viewfinder')} />;
}

// ---------------------------------------------------------------- home

function Home({
  window: win,
  count,
  spent,
  onShoot,
}: {
  window: { open: boolean; label: string };
  count: number | null;
  spent: boolean;
  onShoot: () => void;
}) {
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (spent) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breath, spent]);

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.homeTop}>
        <Text style={styles.wordmark}>PENDANT</Text>
        <Text style={styles.microMuted}>ONE EXPOSURE A DAY</Text>
      </View>

      <View style={styles.homeMid}>
        <Text style={[styles.micro, { color: spent ? darkroom.inkFaint : pigment.vermilion }]}>
          {spent ? 'TODAY IS SPENT' : win.open ? 'THE WINDOW IS OPEN' : 'THE WINDOW HAS CLOSED'}
        </Text>
        <Text style={styles.countdown}>{spent ? '——:——:——' : win.label}</Text>
        <Text style={styles.microFaint}>{spent ? 'COME BACK TOMORROW' : 'CLOSES IN'}</Text>
      </View>

      <View style={styles.homeShutter}>
        <Animated.View style={{ transform: [{ scale: spent ? 1 : scale }] }}>
          <Pressable
            onPress={onShoot}
            disabled={spent || !win.open}
            style={({ pressed }) => [
              styles.shutter,
              (spent || !win.open) && styles.shutterDead,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.shutterCore} />
          </Pressable>
        </Animated.View>
        <Text style={styles.microFaint}>{spent ? 'NO RETAKES' : 'TAP TO EXPOSE'}</Text>
      </View>

      <View style={styles.homeFoot}>
        <Text style={styles.microFaint}>
          {count == null
            ? 'CORPUS OFFLINE'
            : `CORPUS: ${count.toLocaleString()} PUBLIC-DOMAIN WORKS`}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  center: { alignItems: 'center', justifyContent: 'center' },

  homeTop: { alignItems: 'center', paddingTop: space.x9, gap: space.x2 },
  homeMid: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  homeShutter: { alignItems: 'center', gap: space.x5, paddingBottom: space.x8 },
  homeFoot: { alignItems: 'center', paddingBottom: space.x6 },

  wordmark: { ...T.wordmark, color: darkroom.ink },
  countdown: { ...T.numeral, fontSize: 44, lineHeight: 48, color: darkroom.ink },
  micro: { ...T.micro, color: darkroom.inkMuted },
  microMuted: { ...T.micro, color: darkroom.inkMuted },
  microFaint: { ...T.micro, color: darkroom.inkFaint },

  shutter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: pigment.vermilion,
    shadowColor: pigment.vermilion,
    shadowOpacity: 0.55,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  shutterDead: { borderColor: darkroom.line, shadowOpacity: 0 },
  shutterCore: { width: 64, height: 64, borderRadius: 32, backgroundColor: pigment.vermilion },
});
