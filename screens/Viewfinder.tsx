/**
 * PENDANT — screens/Viewfinder.tsx
 * One exposure. No retake, no roll access, no filters. The button disarms on
 * the first press so a double-tap can't cost you the day.
 */

import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
    StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { darkroom, pigment, space, type as T } from '../theme';

export default function Viewfinder({
  onCaptured,
  onCancel,
}: {
  onCaptured: (uri: string) => void;
  onCancel: () => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [armed, setArmed] = useState(true);
  const camera = useRef<CameraView>(null);

  if (!permission) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={darkroom.inkMuted} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.root, styles.center, { padding: space.x6, gap: space.x5 }]}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.permTitle}>PENDANT needs the camera</Text>
        <Text style={styles.permBody}>
          The whole point is that the photo is taken now, here, once. There is no upload path.
        </Text>
        <Pressable onPress={requestPermission} style={styles.permBtn}>
          <Text style={styles.permBtnText}>ALLOW CAMERA</Text>
        </Pressable>
        <Pressable onPress={onCancel} hitSlop={12}>
          <Text style={styles.microFaint}>NOT NOW</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const expose = async () => {
    if (!armed || !camera.current) return;
    setArmed(false); // disarm before the await — this is the one-shot rule
    try {
      const shot = await camera.current.takePictureAsync({ quality: 0.85 });
      console.log('SHOT', JSON.stringify(shot));
      if (shot?.uri) onCaptured(shot.uri);
      else Alert.alert('No frame', 'takePictureAsync returned nothing');
    } catch (e: any) {
      Alert.alert('Capture failed', String(e?.message ?? e));
      setArmed(true);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" />

      <SafeAreaView style={styles.overlay}>
        <View style={styles.top}>
          <Pressable onPress={onCancel} hitSlop={12}>
            <Text style={styles.microFaint}>CLOSE</Text>
          </Pressable>
          <Text style={styles.microWarn}>ONE EXPOSURE · NO RETAKE</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.reticle}>
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>

        <View style={styles.bottom}>
          <Pressable
            onPress={expose}
            disabled={!armed}
            style={({ pressed }) => [styles.shutter, !armed && styles.shutterDead, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.shutterCore, !armed && { backgroundColor: darkroom.inkFaint }]} />
          </Pressable>
          <Text style={styles.microFaint}>{armed ? 'HOLD STILL' : 'EXPOSED'}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: darkroom.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'space-between' },

  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.x4,
    paddingTop: space.x4,
  },
  reticle: { flex: 1, margin: space.x6 },
  bottom: { alignItems: 'center', gap: space.x4, paddingBottom: space.x8 },

  corner: { position: 'absolute', width: 24, height: 24, borderColor: 'rgba(250,247,242,0.7)' },
  tl: { top: 0, left: 0, borderLeftWidth: 2, borderTopWidth: 2 },
  tr: { top: 0, right: 0, borderRightWidth: 2, borderTopWidth: 2 },
  bl: { bottom: 0, left: 0, borderLeftWidth: 2, borderBottomWidth: 2 },
  br: { bottom: 0, right: 0, borderRightWidth: 2, borderBottomWidth: 2 },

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
    elevation: 12,
  },
  shutterDead: { borderColor: darkroom.line, shadowOpacity: 0 },
  shutterCore: { width: 64, height: 64, borderRadius: 32, backgroundColor: pigment.vermilion },

  microFaint: { ...T.micro, color: 'rgba(250,247,242,0.55)' },
  microWarn: { ...T.micro, color: pigment.vermilion },

  permTitle: { ...T.title, color: darkroom.ink, textAlign: 'center' },
  permBody: { ...T.body, color: darkroom.inkMuted, textAlign: 'center' },
  permBtn: {
    borderWidth: 1,
    borderColor: pigment.vermilion,
    paddingHorizontal: space.x5,
    paddingVertical: space.x3,
    borderRadius: 8,
  },
  permBtnText: { ...T.micro, color: pigment.vermilion },
});
