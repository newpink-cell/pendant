/**
 * PENDANT — lib/match.ts
 * photo → three vectors (Mac embedder) → pendant_match() (Supabase) → the reveal.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { supabase } from './supabase';
import { ART_IMAGE_BASE, EMBEDDER_TOKEN, EMBEDDER_URL } from './config';
import * as ImageManipulator from 'expo-image-manipulator';

export type Reveal = {
  id: string;
  title: string;
  artist: string;
  date_display: string | null;
  medium: string | null;
  museum: string;
  credit: string;
  image_url: string;
  source_url: string | null;
  score: number;
  comp_score: number;
  palette_score: number;
  gesture_score: number;
  tier: string;
  why: string;
};

type Vectors = { clip: number[]; palette: number[]; gesture: number[] };

/** POST the frame to the Mac and get back the same three axes the corpus was built with. */
export async function embedPhoto(uri: string): Promise<Vectors> {
  const small = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 800 } }],
    { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
  );

  let status = 0;
  let body = '';

  if (Platform.OS === 'web') {
    // expo-file-system has no web uploader; post the blob with fetch instead.
    const blob = await (await fetch(small.uri)).blob();
    const res = await fetch(EMBEDDER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Pendant-Token': EMBEDDER_TOKEN,
      },
      body: blob,
    });
    status = res.status;
    body = await res.text();
  } else {
    const res = await FileSystem.uploadAsync(EMBEDDER_URL, small.uri, {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Pendant-Token': EMBEDDER_TOKEN,
      },
    });
    status = res.status;
    body = res.body ?? '';
  }

  if (status !== 200) throw new Error(`embedder ${status}: ${body.slice(0, 120)}`);
  const v = JSON.parse(body) as Vectors;
  if (!v?.clip || v.clip.length !== 512) throw new Error('embedder returned a bad vector');
  return v;
}

/** Run the whole match. Returns the single winning artwork, already tiered. */
export async function findPendant(uri: string): Promise<Reveal> {
  const v = await embedPhoto(uri);

  console.log('VEC', v.clip && v.clip.length, v.palette && v.palette.length, v.gesture && v.gesture.length);
  const { data, error } = await supabase.rpc('pm2', {
    // pgvector accepts its literal string form over PostgREST
    q_clip: JSON.stringify(v.clip),
    q_palette: v.palette,
    q_gesture: v.gesture,
    k: 60,
    q_figure: (v as any).figure ?? null,
  });

  if (error) throw new Error(`match failed — ${error.message}`);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('the corpus returned nothing');
  return row as Reveal;
}

/**
 * Where to load the artwork image from.
 * The corpus `image_url` column currently holds museum PAGE urls (an ingest
 * defect — see README), so in dev we serve the cached image off the embedder
 * and only trust image_url when it actually looks like an image.
 */
export function artworkImageUri(r: Reveal): string {
  const u = r.image_url || '';
  console.log("ART URL:", u); const looksLikeImage = /\.(jpe?g|png|webp)(\?|$)/i.test(u) || /\/iiif\//i.test(u);
  return looksLikeImage ? u : `${ART_IMAGE_BASE}/${encodeURIComponent(r.id)}`;
}

/** Live corpus count for the home footer. */
export async function corpusCount(): Promise<number | null> {
  const { count, error } = await supabase
    .from('corpus')
    .select('*', { count: 'exact', head: true });
  return error ? null : count ?? null;
}
