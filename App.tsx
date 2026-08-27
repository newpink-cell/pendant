/**
 * PENDANT — App.tsx (drop 3)
 * Claim → Home → Viewfinder → Analysing → Reveal → Verdict → Wall.
 * Still no navigation library: the daily loop is linear by design.
 *
 * What drop 3 replaced:
 *   useWindow() stub → current_window() RPC, the real global drop
 *   spent (session)  → alreadyShot(windowId), survives reinstall
 *   onFinish no-op   → onDecide → upload + insert → Verdict → Wall
 *   no auth          → handle + passphrase gate
 */

import 'react-native-url-polyfill/auto';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Animated,
  Easing,
  Pressable,
    StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Session } from '@supabase/supabase-js';

import { useFonts, InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';

import { darkroom, pigment, space, type as T, fonts } from './theme';
import { artworkImageUri, corpusCount, Reveal } from './lib/match';
import { currentSession, getProfile, onAuthChange, Profile } from './lib/auth';
import { registerPush } from './lib/notify';
import { alreadyShot, burn, currentWindow, fetchWall, hang, uploadExposure, WindowRow } from './lib/pendants';
import Claim from './screens/Claim';
import Viewfinder from './screens/Viewfinder';
import Analysing from './screens/Analysing';
import RevealScreen from './screens/RevealScreen';
import Verdict, { VerdictPhase } from './screens/Verdict';
import Wall from './screens/Wall';
import PendantDetail from './screens/PendantDetail';
import Onboarding from './screens/Onboarding';
import Confirm from './screens/Confirm';
import Caption from './screens/Caption';
import PublicWall from './screens/PublicWall';
import Artwork from './screens/Artwork';
import Nav, { Tab } from './screens/Nav';
import Gallery from './screens/Gallery';
import Activity from './screens/Activity';
import PostDetail from './screens/PostDetail';
import ShareCard from './screens/ShareCard';
import Settings from './screens/Settings';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Splash from './screens/Splash';
import Shell from './screens/Shell';
import Enter from './screens/Enter';
import { activity as fetchActivity } from './lib/social';
import Contact from './screens/Contact';

type Screen = 'home' | 'viewfinder' | 'confirm' | 'analysing' | 'reveal' | 'caption' | 'verdict' | 'wall' | 'detail' | 'settings' | 'discover' | 'publicwall' | 'artwork' | 'share' | 'tabs' | 'post' | 'activity' | 'contact';

function useWindow(authed: boolean) {
  const [win, setWin] = useState<WindowRow | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const fetching = useRef(false);

  const refresh = useCallback(() => {
    if (fetching.current) return;
    fetching.current = true;
    currentWindow()
      .then(setWin)
      .catch(() => setWin(null))
      .finally(() => {
        fetching.current = false;
      });
  }, []);

  useEffect(() => {
    if (authed) refresh();
  }, [authed, refresh]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (win && now >= Date.parse(win.closes_at)) refresh();
  }, [now, win, refresh]);

  if (!win) {
    return { id: null as string | null, state: 'offline' as const, label: '——:——:——', refresh };
  }

  const opens = Date.parse(win.opens_at);
  const closes = Date.parse(win.closes_at);
  const open = now >= opens && now < closes;
  const s = Math.max(0, Math.floor(((open ? closes : opens) - now) / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    id: win.id,
    state: open ? ('open' as const) : ('pending' as const),
    label: `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`,
    refresh,
  };
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}

function Root() {
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  });

  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [screen, setScreen] = useState<Screen>('home');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [spent, setSpent] = useState(false);
  const [backTo, setBackTo] = useState<Screen>('tabs');
  const [openId, setOpenId] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const [openHandle, setOpenHandle] = useState<string | null>(null);
  const [openArtwork, setOpenArtwork] = useState<string | null>(null);
  const [sharePendant, setSharePendant] = useState<any>(null);
  const [shareFrom, setShareFrom] = useState<'detail' | 'verdict'>('detail');
  const [tabIndex, setTabIndex] = useState(1);
  const [openPost, setOpenPost] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);
  const [counts, setCounts] = useState({ hung: 0, burned: 0 });
  const [verdict, setVerdict] = useState<{
    phase: VerdictPhase;
    choice: 'hung' | 'burned';
    seq?: number;
    error?: string;
  } | null>(null);

  const authed = session != null;
  const win = useWindow(authed);

  useEffect(() => {
    AsyncStorage.getItem('pendant.onboarded').then((v) => setOnboarded(v === '1'));
    currentSession().then(setSession);
    return onAuthChange(setSession);
  }, []);

  useEffect(() => {
    if (!authed) return;
    Promise.all([fetchActivity(1), AsyncStorage.getItem('pendant.activity.seen')])
      .then(([rows, seen]) => {
        if (!rows.length) return setUnread(false);
        setUnread(!seen || Date.parse(rows[0].created_at) > Number(seen));
      })
      .catch(() => {});
    corpusCount().then(setCount);
    getProfile().then(setProfile);
    fetchWall()
      .then((w) =>
        setCounts({
          hung: w.pendants.filter((x) => x.status === 'hung').length,
          burned: w.pendants.filter((x) => x.status === 'burned').length,
        }),
      )
      .catch(() => {});
  }, [authed]);

  useEffect(() => {
    if (!authed || !win.id) return;
    alreadyShot(win.id)
      .then(setSpent)
      .catch(() => {});
  }, [authed, win.id]);

  useEffect(() => {
    if (!session) return;
    registerPush().catch(() => {});
  }, [session]);

  const home = useCallback(() => {
    setScreen('home');
    setPhotoUri(null);
    setReveal(null);
    setVerdict(null);
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'home') return false;
      if (
        screen === 'settings' ||
        screen === 'activity' ||
        screen === 'wall' ||
        screen === 'viewfinder' ||
        screen === 'contact' ||
        screen === 'confirm'
      ) {
        home();
        return true;
      }
      if (screen === 'post' || screen === 'detail' || screen === 'publicwall') {
        setScreen(backTo);
        return true;
      }
      if (screen === 'artwork' || screen === 'share') {
        setScreen('detail');
        return true;
      }
      return true; // mid-ritual: no retreat
    });
    return () => sub.remove();
  }, [screen, home]);

  const decide = useCallback(
    async (choice: 'hung' | 'burned', caption = '', audience: 'private' | 'public' = 'private') => {
      if (!win.id || !reveal || !photoUri) return;
      setVerdict({ phase: 'saving', choice });
      setScreen('verdict');
      try {
        if (choice === 'hung') {
          const photoPath = await uploadExposure(win.id, photoUri);
          const { seq } = await hang({
            windowId: win.id,
            photoPath,
            artworkId: reveal.id,
            artworkTitle: reveal.title,
            artworkArtist: reveal.artist,
            artworkDate: reveal.date_display ?? '',
            artworkUrl: artworkImageUri(reveal),
            score: reveal.score,
            tier: reveal.tier,
            composition: reveal.comp_score,
            palette: reveal.palette_score,
            gesture: reveal.gesture_score,
            whyLine: reveal.why,
            caption,
            audience,
          });
          setVerdict({ phase: 'hung', choice, seq });
        } else {
          await burn(win.id);
          setVerdict({ phase: 'burned', choice });
        }
        setSpent(true);
        getProfile().then(setProfile);
        fetchWall()
          .then((w) =>
            setCounts({
              hung: w.pendants.filter((x) => x.status === 'hung').length,
              burned: w.pendants.filter((x) => x.status === 'burned').length,
            }),
          )
          .catch(() => {});
      } catch (e: any) {
        setVerdict({
          phase: 'error',
          choice,
          error: (e?.message ?? 'THE WRITE FAILED').toUpperCase(),
        });
      }
    },
    [win.id, reveal, photoUri],
  );

  const burnNow = useCallback(async () => {
    if (!win.id) return;
    setVerdict({ phase: 'saving', choice: 'burned' });
    setScreen('verdict');
    try {
      await burn(win.id);
      setVerdict({ phase: 'burned', choice: 'burned' });
      setSpent(true);
      getProfile().then(setProfile);
    } catch (e: any) {
      setVerdict({
        phase: 'error',
        choice: 'burned',
        error: (e?.message ?? 'THE WRITE FAILED').toUpperCase(),
      });
    }
  }, [win.id]);

  if (!splashDone) {
    if (fontsLoaded) return <Splash onDone={() => setSplashDone(true)} />;
    return <View style={[styles.root, styles.center]} />;
  }

  if (!fontsLoaded || session === undefined || onboarded === null) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={darkroom.inkMuted} />
      </View>
    );
  }

  if (!onboarded) {
    return (
      <Onboarding
        onDone={() => {
          AsyncStorage.setItem('pendant.onboarded', '1');
          setOnboarded(true);
        }}
      />
    );
  }

  if (!authed) return <Claim onEntered={home} />;

  if (screen === 'activity') {
    return (
      <Enter>
        <Activity
          onOpenPost={(id) => {
            setOpenPost(id);
            setScreen('post');
          }}
        />
      </Enter>
    );
  }

  if (screen === 'post' && openPost) {
    return (
      <PostDetail
        id={openPost}
        onBack={() => setScreen(backTo)}
        onOpenWall={(h) => {
          setOpenHandle(h);
          setScreen('publicwall');
        }}
      />
    );
  }

  if (screen === 'share' && sharePendant) {
    return (
      <ShareCard
        p={sharePendant}
        handle={profile?.handle ?? null}
        displayName={profile?.display_name ?? profile?.handle ?? null}
        onBack={() => setScreen(shareFrom)}
      />
    );
  }

  if (screen === 'artwork' && openArtwork) {
    return <Artwork artworkId={openArtwork} onBack={() => setScreen('detail')} />;
  }

  if (screen === 'publicwall' && openHandle) {
    return <PublicWall handle={openHandle} onBack={() => setScreen(backTo)} />;
  }

  if (screen === 'settings') {
    return (
      <Settings
        profile={profile}
        corpusCount={count}
        hung={counts.hung}
        burned={counts.burned}
        onBack={home}
      />
    );
  }

  if (screen === 'contact') {
    return (
      <Contact
        onCancel={() => setScreen('home')}
        onPick={(uri, r) => { setPhotoUri(uri); setReveal(r); setScreen('reveal'); }}
      />
    );
  }

  if (screen === 'viewfinder') {
    return (
      <Viewfinder
        onCancel={home}
        onCaptured={(uri) => {
          setPhotoUri(uri);
          setScreen('confirm');
        }}
      />
    );
  }

  if (screen === 'confirm' && photoUri) {
    return (
      <Confirm
        photoUri={photoUri}
        onFindPair={() => setScreen('analysing')}
        onBurn={burnNow}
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
    return (
      <RevealScreen
        photoUri={photoUri}
        reveal={reveal}
        onDecide={(status) => (status === 'hung' ? setScreen('caption') : decide('burned'))}
      />
    );
  }

  if (screen === 'caption' && photoUri && reveal) {
    return (
      <Caption
        photoUri={photoUri}
        reveal={reveal}
        handle={profile?.handle ?? null}
        onBack={() => setScreen('reveal')}
        onHang={(cap, aud) => decide('hung', cap, aud)}
      />
    );
  }

  if (screen === 'verdict' && verdict) {
    return (
      <Verdict
        phase={verdict.phase}
        choice={verdict.choice}
        tierName={reveal?.tier}
        score={reveal?.score}
        photoUri={photoUri}
        artworkUri={reveal ? artworkImageUri(reveal) : null}
        seq={verdict.seq}
        streak={profile?.streak}
        error={verdict.error}
        onWall={() => setScreen('wall')}
        onGallery={() => { setTabIndex(0); setScreen('tabs'); }}
        onShare={() => {
          if (!reveal || !photoUri) return;
          setSharePendant({
            seq: verdict.seq ?? 0,
            status: 'hung',
            caption: null,
            artwork_artist: reveal.artist,
            artwork_title: reveal.title,
            artwork_date: reveal.date_display,
            artwork_url: artworkImageUri(reveal),
            score: reveal.score,
            tier: reveal.tier,
            photoUrl: photoUri,
          });
          setShareFrom('verdict');
          setScreen('share');
        }}
        onHome={home}
        onRetry={() => (reveal ? decide(verdict.choice) : burnNow())}
      />
    );
  }

  if (screen === 'detail' && openId) {
    return (
      <PendantDetail
        id={openId}
        displayName={profile?.display_name ?? profile?.handle ?? null}
        onBack={() => setScreen(backTo)}
        onOpenArtwork={(aid) => {
          setOpenArtwork(aid);
          setScreen('artwork');
        }}
        onShare={(full) => {
          setSharePendant(full);
          setShareFrom('detail');
          setScreen('share');
        }}
      />
    );
  }

  if (screen === 'wall') {
    return (
      <Wall
        onBack={home}
        onOpen={(id) => {
          setOpenId(id);
          setBackTo('wall');
          setScreen('detail');
        }}
      />
    );
  }

  const openPostFrom = (id: string) => {
    setOpenPost(id);
    setBackTo('tabs');
    setScreen('post');
  };
  const openWallFrom = (h: string) => {
    setOpenHandle(h);
    setBackTo('tabs');
    setScreen('publicwall');
  };

  return (
    <Shell
      index={tabIndex}
      onIndex={setTabIndex}
      live={win.state === 'open' && !spent}
      unread={unread}
      onShoot={() => (win.state === 'open' && !spent ? setScreen('viewfinder') : undefined)}
      renderHome={() => (
        <Home
          window={win}
          count={count}
          spent={spent}
          handle={profile?.handle ?? null}
          onContact={() => setScreen('contact')}
          onShoot={() => setScreen('viewfinder')}
          onWall={() => setScreen('wall')}
          onSettings={() => setScreen('settings')}
          onDiscover={() => {}}
          onActivity={() => {
            setUnread(false);
            AsyncStorage.setItem('pendant.activity.seen', String(Date.now()));
            setScreen('activity');
          }}
          unread={unread}
        />
      )}
      renderGallery={() => (
        <Gallery
          locked={counts.hung + counts.burned === 0}
          windowOpen={win.state === 'open'}
          onShoot={() => setScreen('viewfinder')}
          onOpenPost={openPostFrom}
          onOpenWall={openWallFrom}
        />
      )}
      renderYou={() => (
        <Wall
          onSettings={() => setScreen('settings')}
          onBack={() => {}}
          onOpen={(id) => {
            setOpenId(id);
            setBackTo('tabs');
            setScreen('detail');
          }}
        />
      )}
    />
  );
}

function Home({
  window: win,
  count,
  spent,
  handle,
  onShoot,
  onContact,
  onWall,
  onSettings,
  onDiscover,
  onActivity,
  unread,
}: {
  window: { state: 'open' | 'pending' | 'offline'; label: string };
  count: number | null;
  spent: boolean;
  handle: string | null;
  onShoot: () => void;
  onContact: () => void;
  onWall: () => void;
  onSettings: () => void;
  onDiscover: () => void;
  onActivity: () => void;
  unread: boolean;
}) {
  const breath = useRef(new Animated.Value(0)).current;
  const live = win.state === 'open' && !spent;

  useEffect(() => {
    if (!live) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breath, live]);

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  const status = spent
    ? 'TODAY IS SPENT'
    : win.state === 'open'
      ? 'THE WINDOW IS OPEN'
      : win.state === 'pending'
        ? 'THE NEXT WINDOW'
        : 'NO WINDOW ANSWERS';

  const under = spent
    ? 'COME BACK FOR THE NEXT ONE'
    : win.state === 'open'
      ? 'CLOSES IN'
      : 'OPENS IN';

  const dateLine = new Date()
    .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.homeTop}>
        <Pressable onPress={onActivity} hitSlop={12} style={styles.bell}>
          <View style={styles.bellDome} />
          <View style={styles.bellBar} />
          {unread && <View style={styles.bellDot} />}
        </Pressable>
        <Text style={styles.dateLine}>{dateLine}</Text>
      </View>

      <View style={styles.homeMid}>
        <Text style={styles.headline}>{status === 'THE WINDOW IS OPEN' ? 'The window\nis open.' : status === 'TODAY IS SPENT' ? 'Today is\nspent.' : 'The shutter\nwaits.'}</Text>
        <Text style={styles.headlineSub}>
          {live ? 'What does today look like?' : 'The light will come back.'}
        </Text>
        <View style={styles.countBlock}>
          <Text style={styles.dataL}>{spent ? '——:——:——' : win.label}</Text>
          <Text style={styles.dataLabel}>{win.state === 'offline' && !spent ? '' : under}</Text>
        </View>
      </View>

      <View style={styles.homeShutter}>
        {live && (
          <Animated.View style={{ transform: [{ scale }] }}>
            <Pressable
              onPress={onShoot}
              style={({ pressed }) => [styles.shutter, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.shutterCore} />
            </Pressable>
          </Animated.View>
        )}
        <Text style={styles.microFaint}>
          {spent ? 'NO RETAKES' : live ? 'OPEN THE CAMERA' : 'THE SHUTTER WAITS'}
        </Text>
        {live && (
          <Pressable onPress={onContact} hitSlop={10}>
            <Text style={styles.contactLink}>OR PICK FROM THE GALLERY · PRACTICE</Text>
          </Pressable>
        )}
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
  tabRoot: { flex: 1, backgroundColor: '#FAF7F2' },
  tabBody: { flex: 1, backgroundColor: '#FAF7F2' },
  center: { alignItems: 'center', justifyContent: 'center' },

  homeTop: { alignItems: 'center', paddingTop: space.x9, gap: space.x2 },
  homeMid: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.x3 },
  homeShutter: { alignItems: 'center', gap: space.x5, paddingBottom: space.x8 },
  homeFoot: { paddingBottom: space.x6, paddingHorizontal: space.x5, gap: space.x4 },
  footRule: { height: 1, backgroundColor: darkroom.hairline },
  footRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateLine: { ...T.micro, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: darkroom.inkFaint, textAlign: 'center' },
  headline: { fontFamily: fonts.serif, fontSize: 48, lineHeight: 50, letterSpacing: -1.6, color: darkroom.ink, textAlign: 'center' },
  headlineSub: { fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: darkroom.inkMuted, textAlign: 'center', marginTop: space.x3 },
  countBlock: { alignItems: 'center', marginTop: space.x7, gap: space.x1 },
  dataL: { fontFamily: fonts.monoMed, fontSize: 20, lineHeight: 24, letterSpacing: 0.4, color: darkroom.ink },
  dataLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: darkroom.inkFaint },

  wordmark: { ...T.wordmark, color: darkroom.ink },
  bell: { position: 'absolute', right: 24, top: 4, alignItems: 'center' },
  bellDome: {
    width: 14, height: 12, borderWidth: 1.5, borderBottomWidth: 0,
    borderTopLeftRadius: 7, borderTopRightRadius: 7, borderColor: darkroom.inkMuted,
  },
  bellBar: { width: 19, height: 1.5, borderRadius: 1, backgroundColor: darkroom.inkMuted },
  bellDot: {
    position: 'absolute', top: -3, right: -4,
    width: 7, height: 7, borderRadius: 4, backgroundColor: pigment.vermilion,
  },
  countdown: { ...T.numeral, fontSize: 44, lineHeight: 48, color: darkroom.ink },
  micro: { ...T.micro, color: darkroom.inkMuted },
  microMuted: { ...T.micro, color: darkroom.inkMuted },
  microFaint: { ...T.micro, color: darkroom.inkFaint },
  contactLink: { ...T.micro, color: pigment.vermilion, textDecorationLine: 'underline', marginTop: 4 },
  wallLink: { ...T.micro, color: darkroom.inkMuted, textDecorationLine: 'underline' },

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
