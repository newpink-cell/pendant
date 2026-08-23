/**
 * PENDANT — lib/pendants.ts (drop 3)
 * The write side. Burn inserts a row with no photo_path: the wall keeps the
 * gap, not the image. seq + streak are assigned by the DB trigger.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';

export type WindowRow = {
  id: string;
  day: string;
  opens_at: string;
  closes_at: string;
  state: 'open' | 'pending';
};

export async function currentWindow(): Promise<WindowRow | null> {
  const { data, error } = await supabase.rpc('current_window');
  if (error) throw new Error(error.message);
  return (data?.[0] as WindowRow) ?? null;
}

export async function alreadyShot(windowId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('pendants')
    .select('id')
    .eq('window_id', windowId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data != null;
}

async function uid(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error('NO SESSION');
  return data.user.id;
}

/** If SDK 57 complains about the import above, use 'expo-file-system/legacy'. */
export async function uploadExposure(windowId: string, photoUri: string): Promise<string> {
  const userId = await uid();
  const path = `${userId}/${windowId}.jpg`;

  const base64 = await FileSystem.readAsStringAsync(photoUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { error } = await supabase.storage
    .from('exposures')
    .upload(path, decode(base64), { contentType: 'image/jpeg', upsert: true });
  if (error) throw new Error(error.message);
  return path;
}

export type HangInput = {
  windowId: string;
  photoPath: string;
  artworkId: string;
  artworkTitle: string;
  artworkArtist: string;
  artworkDate: string;
  artworkUrl: string;
  score: number;
  tier: string;
  composition: number;
  palette: number;
  gesture: number;
  whyLine: string;
};

export async function hang(i: HangInput) {
  const userId = await uid();
  const { data, error } = await supabase
    .from('pendants')
    .insert({
      user_id: userId,
      window_id: i.windowId,
      status: 'hung',
      photo_path: i.photoPath,
      artwork_id: i.artworkId,
      artwork_title: i.artworkTitle,
      artwork_artist: i.artworkArtist,
      artwork_date: i.artworkDate,
      artwork_url: i.artworkUrl,
      score: Math.round(i.score),
      tier: i.tier,
      composition: Math.round(i.composition),
      palette: Math.round(i.palette),
      gesture: Math.round(i.gesture),
      why_line: i.whyLine,
    })
    .select('seq')
    .single();
  if (error) {
    if (error.code === '23505') throw new Error('THIS WINDOW IS ALREADY SPENT');
    throw new Error(error.message);
  }
  return data as { seq: number };
}

export async function burn(windowId: string) {
  const userId = await uid();
  const { error } = await supabase
    .from('pendants')
    .insert({ user_id: userId, window_id: windowId, status: 'burned' });
  if (error) {
    if (error.code === '23505') throw new Error('THIS WINDOW IS ALREADY SPENT');
    throw new Error(error.message);
  }
}

export type PendantRow = {
  id: string;
  status: 'hung' | 'burned';
  photo_path: string | null;
  artwork_title: string | null;
  artwork_artist: string | null;
  artwork_url: string | null;
  score: number | null;
  tier: string | null;
  seq: number;
  created_at: string;
};

export type Wall = {
  pendants: PendantRow[];
  photoUrls: Record<string, string>;
};

export async function fetchWall(): Promise<Wall> {
  const { data, error } = await supabase
    .from('pendants')
    .select(
      'id, status, photo_path, artwork_title, artwork_artist, artwork_url, score, tier, seq, created_at',
    )
    .order('seq', { ascending: true });
  if (error) throw new Error(error.message);

  const pendants = (data ?? []) as PendantRow[];
  const paths = pendants.map((p) => p.photo_path).filter(Boolean) as string[];

  const photoUrls: Record<string, string> = {};
  if (paths.length) {
    const { data: signed } = await supabase.storage
      .from('exposures')
      .createSignedUrls(paths, 3600);
    for (const s of signed ?? []) {
      if (s.signedUrl && s.path) photoUrls[s.path] = s.signedUrl;
    }
  }
  return { pendants, photoUrls };
}

export type PendantFull = PendantRow & {
  artwork_date: string | null;
  composition: number | null;
  palette: number | null;
  gesture: number | null;
  why_line: string | null;
  window_opens_at: string | null;
  photoUrl?: string;
};

/** One accession record, with the window it was shot in and a signed photo URL. */
export async function fetchPendant(id: string): Promise<PendantFull> {
  const { data, error } = await supabase
    .from('pendants')
    .select(
      'id, status, photo_path, artwork_title, artwork_artist, artwork_date, artwork_url, score, tier, composition, palette, gesture, why_line, seq, created_at, windows(opens_at)',
    )
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);

  const row = data as any;
  const out: PendantFull = {
    ...row,
    window_opens_at: row.windows?.opens_at ?? null,
  };

  if (row.photo_path) {
    const { data: signed } = await supabase.storage
      .from('exposures')
      .createSignedUrl(row.photo_path, 3600);
    out.photoUrl = signed?.signedUrl;
  }
  return out;
}
