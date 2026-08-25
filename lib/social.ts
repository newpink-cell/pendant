/**
 * PENDANT — lib/social.ts (drop 5)
 * Brushstrokes and notes. Both only exist on public hung pendants; RLS
 * enforces that, these functions just ask politely.
 */

import { supabase } from './supabase';

async function uid(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error('NO SESSION');
  return data.user.id;
}

export type FeedRow = {
  id: string;
  seq: number;
  caption: string | null;
  created_at: string;
  photo_path: string | null;
  artwork_url: string | null;
  artwork_title: string | null;
  artwork_artist: string | null;
  score: number | null;
  tier: string | null;
  handle: string;
  display_name: string | null;
  strokes: number;
  notes: number;
  reacted: boolean;
  mine: boolean;
  user_id: string;
  following: boolean;
  photoUrl?: string;
};

async function signPhotos<T extends { photo_path: string | null; photoUrl?: string }>(rows: T[]) {
  const paths = rows.map((r) => r.photo_path).filter(Boolean) as string[];
  if (!paths.length) return rows;
  const { data, error } = await supabase.storage.from('exposures').createSignedUrls(paths, 604800);
  console.log('SIGN', paths.length, 'err', error?.message, 'got', data?.length, data?.[0]?.signedUrl?.slice(0,90));
  const map: Record<string, string> = {};
  for (const x of data ?? []) if (x.signedUrl && x.path) map[x.path] = x.signedUrl;
  for (const r of rows) if (r.photo_path) r.photoUrl = map[r.photo_path];
  return rows;
}

export async function feed(lim = 24, mode: 'all' | 'following' = 'all'): Promise<FeedRow[]> {
  const { data, error } = await supabase.rpc('feed', { lim, mode });
  if (error) throw new Error(error.message);
  return signPhotos((data ?? []) as FeedRow[]);
}

export async function toggleStroke(pendantId: string, on: boolean) {
  const userId = await uid();
  if (on) {
    const { error } = await supabase
      .from('reactions')
      .insert({ pendant_id: pendantId, user_id: userId });
    if (error && error.code !== '23505') throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from('reactions')
      .delete()
      .eq('pendant_id', pendantId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
  }
}

export type Note = {
  id: string;
  body: string;
  created_at: string;
  handle: string;
  display_name: string | null;
  mine: boolean;
};

export async function fetchNotes(pendantId: string): Promise<Note[]> {
  const { data: me } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('comments')
    .select('id, body, created_at, user_id, profiles(handle, display_name)')
    .eq('pendant_id', pendantId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as any[]).map((c) => ({
    id: c.id,
    body: c.body,
    created_at: c.created_at,
    handle: c.profiles?.handle ?? 'unknown',
    display_name: c.profiles?.display_name ?? null,
    mine: c.user_id === me.user?.id,
  }));
}

export async function addNote(pendantId: string, body: string) {
  const userId = await uid();
  const { error } = await supabase
    .from('comments')
    .insert({ pendant_id: pendantId, user_id: userId, body: body.trim() });
  if (error) throw new Error(error.message);
}

export async function deleteNote(id: string) {
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export type ActivityRow = {
  kind: 'stroke' | 'note';
  actor_handle: string;
  actor_name: string | null;
  pendant_id: string;
  pendant_seq: number;
  body: string | null;
  created_at: string;
};

export async function activity(lim = 40): Promise<ActivityRow[]> {
  const { data, error } = await supabase.rpc('activity', { lim });
  if (error) throw new Error(error.message);
  return (data ?? []) as ActivityRow[];
}

export async function isFollowing(userId: string): Promise<boolean> {
  const me = await uid();
  const { data } = await supabase
    .from('follows')
    .select('followee')
    .eq('follower', me)
    .eq('followee', userId)
    .maybeSingle();
  return data != null;
}

export async function toggleFollow(userId: string, on: boolean) {
  const me = await uid();
  if (on) {
    const { error } = await supabase.from('follows').insert({ follower: me, followee: userId });
    if (error && error.code !== '23505') throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower', me)
      .eq('followee', userId);
    if (error) throw new Error(error.message);
  }
}
