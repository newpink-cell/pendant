/**
 * PENDANT — lib/auth.ts (drop 3)
 * Handle + passphrase. No email, no reset, no recovery.
 * The handle maps to a synthetic address ({handle}@pendant.local) that no
 * mail will ever reach. Auth enforces uniqueness for free; the passphrase,
 * not the phone, is the single point of failure.
 *
 * ONE-TIME: Supabase → Authentication → Sign In / Providers → Email →
 * turn OFF "Confirm email".
 */

import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

const HANDLE_RE = /^[a-z0-9_]{3,20}$/;
const emailFor = (handle: string) => `${handle}@pendant.local`;

export type Profile = {
  id: string;
  handle: string;
  display_name: string | null;
  streak: number;
  longest: number;
};

const normalize = (handle: string) => handle.trim().toLowerCase();

export async function claimWall(
  handle: string,
  displayName: string,
  passphrase: string,
): Promise<Session> {
  const h = normalize(handle);
  if (!HANDLE_RE.test(h)) throw new Error('HANDLE: 3–20 CHARS · a–z 0–9 _');
  if (passphrase.length < 8) throw new Error('PASSPHRASE: 8 CHARACTERS OR MORE');

  const { data, error } = await supabase.auth.signUp({
    email: emailFor(h),
    password: passphrase,
  });

  if (error) {
    const m = error.message.toLowerCase();
    if (m.includes('already registered')) throw new Error('THAT WALL IS CLAIMED');
    throw new Error(error.message.toUpperCase());
  }
  if (!data.session || !data.user) {
    throw new Error('DISABLE "CONFIRM EMAIL" IN SUPABASE AUTH SETTINGS');
  }

  const { error: pErr } = await supabase.from('profiles').insert({
    id: data.user.id,
    handle: h,
    display_name: displayName.trim() || h,
  });
  if (pErr) throw new Error(pErr.message.toUpperCase());

  return data.session;
}

export async function returnToWall(handle: string, passphrase: string): Promise<Session> {
  const h = normalize(handle);
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailFor(h),
    password: passphrase,
  });
  if (error) throw new Error('NO WALL ANSWERS TO THAT HANDLE AND PASSPHRASE');
  return data.session!;
}

export async function currentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthChange(cb: (session: Session | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_evt, session) => cb(session));
  return () => data.subscription.unsubscribe();
}

export async function getProfile(): Promise<Profile | null> {
  const { data: s } = await supabase.auth.getUser();
  if (!s.user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, handle, display_name, streak, longest')
    .eq('id', s.user.id)
    .maybeSingle();
  return (data as Profile) ?? null;
}

export const signOut = () => supabase.auth.signOut();
