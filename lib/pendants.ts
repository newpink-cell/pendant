/**
 * PENDANT — lib/pendants.ts (drop 3)
 * The write side. Burn inserts a row with no photo_path: the wall keeps the
 * gap, not the image. seq + streak are assigned by the DB trigger.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';
import * as ImageManipulator from 'expo-image-manipulator';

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
    .eq('user_id', await uid())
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

  const small = await ImageManipulator.manipulateAsync(
    photoUri,
    [{ resize: { width: 1600 } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );
  const base64 = small.base64!;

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
  caption?: string;
  audience?: 'private' | 'public';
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
      caption: i.caption || null,
      audience: i.audience ?? 'private',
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
  const userId = await uid();
  const { data, error } = await supabase
    .from('pendants')
    .select(
      'id, status, photo_path, artwork_title, artwork_artist, artwork_url, score, tier, seq, created_at',
    )
    .eq('user_id', userId)
    .order('seq', { ascending: true });
  if (error) throw new Error(error.message);

  const pendants = (data ?? []) as PendantRow[];
  const paths = pendants.map((p) => p.photo_path).filter(Boolean) as string[];

  const photoUrls: Record<string, string> = {};
  if (paths.length) {
    const { data: signed } = await supabase.storage
      .from('exposures')
      .createSignedUrls(paths, 604800);
    for (const s of signed ?? []) {
      if (s.signedUrl && s.path) photoUrls[s.path] = s.signedUrl;
    }
  }
  return { pendants, photoUrls };
}

export type PendantFull = PendantRow & {
  artwork_id: string | null;
  caption: string | null;
  audience: 'private' | 'public';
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
      'id, status, photo_path, artwork_id, artwork_title, artwork_artist, artwork_date, artwork_url, score, tier, composition, palette, gesture, why_line, caption, audience, seq, created_at, windows(opens_at)',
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
      .createSignedUrl(row.photo_path, 604800);
    out.photoUrl = signed?.signedUrl;
  }
  return out;
}

export type PublicWall = {
  userId: string;
  handle: string;
  displayName: string | null;
  streak: number;
  pendants: PendantRow[];
  photoUrls: Record<string, string>;
};

/** Anyone's wall, by handle. Only public + hung pendants come back — RLS
 *  enforces that server-side; this just asks. */
export async function fetchPublicWall(handle: string): Promise<PublicWall | null> {
  const h = handle.trim().toLowerCase().replace(/^@/, '');

  const { data: prof } = await supabase
    .from('profiles')
    .select('id, handle, display_name, streak')
    .ilike('handle', h)
    .maybeSingle();
  if (!prof) return null;

  const { data, error } = await supabase
    .from('pendants')
    .select('id, status, photo_path, artwork_title, artwork_artist, artwork_url, score, tier, seq, created_at')
    .eq('user_id', (prof as any).id)
    .eq('audience', 'public')
    .eq('status', 'hung')
    .order('seq', { ascending: true });
  if (error) throw new Error(error.message);

  const pendants = (data ?? []) as PendantRow[];
  const paths = pendants.map((x) => x.photo_path).filter(Boolean) as string[];
  const photoUrls: Record<string, string> = {};
  if (paths.length) {
    const { data: signed } = await supabase.storage.from('exposures').createSignedUrls(paths, 604800);
    for (const x of signed ?? []) if (x.signedUrl && x.path) photoUrls[x.path] = x.signedUrl;
  }

  return {
    userId: (prof as any).id,
    handle: (prof as any).handle,
    displayName: (prof as any).display_name,
    streak: (prof as any).streak,
    pendants,
    photoUrls,
  };
}

/** Change your mind about a pendant you already hung. */
export async function setAudience(id: string, audience: 'private' | 'public') {
  const { error } = await supabase.from('pendants').update({ audience }).eq('id', id);
  if (error) throw new Error(error.message);
}

export type RecentRow = {
  id: string; seq: number; caption: string | null; created_at: string;
  photo_path: string | null; artwork_url: string | null;
  artwork_title: string | null; artwork_artist: string | null;
  score: number | null; tier: string | null;
  handle: string; display_name: string | null;
  photoUrl?: string;
};

/** Recent public hangs across every wall. Server caps the limit. */
export async function recentPublic(lim = 24): Promise<RecentRow[]> {
  const { data, error } = await supabase.rpc('recent_public', { lim });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as RecentRow[];

  const paths = rows.map((r) => r.photo_path).filter(Boolean) as string[];
  if (paths.length) {
    const { data: signed } = await supabase.storage.from('exposures').createSignedUrls(paths, 604800);
    const map: Record<string, string> = {};
    for (const x of signed ?? []) if (x.signedUrl && x.path) map[x.path] = x.signedUrl;
    for (const r of rows) if (r.photo_path) r.photoUrl = map[r.photo_path];
  }
  return rows;
}

export type ArtworkRecord = {
  id: string;
  title: string | null;
  artist: string | null;
  date_display: string | null;
  medium: string | null;
  museum: string | null;
  credit: string | null;
  image_url: string | null;
  source_url: string | null;
  pairings: number;
};

/** One work from the corpus, plus how many public exposures have landed on it. */
export async function fetchArtwork(id: string): Promise<ArtworkRecord> {
  const { data, error } = await supabase
    .from('corpus')
    .select('id, title, artist, date_display, medium, museum, credit, image_url, source_url')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);

  const { count } = await supabase
    .from('pendants')
    .select('id', { count: 'exact', head: true })
    .eq('artwork_id', id)
    .eq('status', 'hung');

  return { ...(data as any), pairings: count ?? 0 };
}
