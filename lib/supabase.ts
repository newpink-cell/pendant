// PENDANT — Supabase client (uses the PUBLISHABLE key — safe in app code)
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://usdrcnooieqsastqrwzw.supabase.co";
// Settings → API Keys → Publishable key (sb_publishable_...)
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JWgr1UHkHsp2KokreeYM4g_ghKLH2MA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Artwork = {
  id: string;
  title: string;
  artist: string;
  date_display: string | null;
  medium: string | null;
  museum: string;
  credit: string;
  image_url: string;
  source_url: string | null;
};

/** Sanity check used by the Home screen: proves the corpus is reachable. */
export async function corpusCount(): Promise<number> {
  const { count, error } = await supabase
    .from("corpus")
    .select("*", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}
