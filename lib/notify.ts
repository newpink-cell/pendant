/**
 * PENDANT — lib/notify.ts
 * Push token registration. One knock a day is the promise; the server decides
 * when to knock. This file only gets permission and parks the token.
 */

import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from './supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function registerPush(): Promise<string | null> {
  if (!Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'PENDANT',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200],
      lightColor: '#E2431F',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== 'granted') {
    const asked = await Notifications.requestPermissionsAsync();
    status = asked.status;
  }
  if (status !== 'granted') return null;

  const projectId =
    (Constants.expoConfig as any)?.extra?.eas?.projectId ??
    (Constants as any)?.easConfig?.projectId;
  if (!projectId) return null;

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;

  try {
    const { data } = await supabase.auth.getUser();
    const me = data.user?.id;
    if (!me) return token;
    await supabase.from('profiles').update({ expo_push_token: token }).eq('id', me);
  } catch {
    return token;
  }
  return token;
}

export async function clearPush() {
  try {
    const { data } = await supabase.auth.getUser();
    const me = data.user?.id;
    if (!me) return;
    await supabase.from('profiles').update({ expo_push_token: null }).eq('id', me);
  } catch {
    // nothing to clear
  }
}