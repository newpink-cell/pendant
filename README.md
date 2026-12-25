# PENDANT

One photograph a day, hung beside the public-domain artwork it rhymes with.

PENDANT is a daily-constraint camera app. You get one shot a day: no uploads, no filters, no retakes. Each shot is matched against 13,500 public-domain works from the Met and the Cleveland Museum of Art on three axes, composition, palette and gesture, and the match is explained in one plain sentence instead of asserted.

Status: in closed testing, two builds shipped to real users. There is no public release yet.

<!-- TODO: three or four screenshots here once they are captured from a running build -->

## How it works

1. One frame, captured on device. Miss the window and the day is forfeit.
2. The frame is embedded with a CLIP model served on Modal.
3. The embedding is matched against the artwork corpus for the three scores.
4. The reveal: the photograph hung beside the artwork, with the scores and one sentence on why the pair holds. Tiers are in words, Uncanny, Arguable, A stretch.
5. After the reveal, the social layer: the Wall of friends' pairs, a Gallery curated at 18:00, and a collection that opens a new room every thirty days.

## Stack

- React Native 0.86 with Expo SDK 57, TypeScript
- Supabase for auth, storage and the social graph
- CLIP matching served on Modal; the corpus is ingested and classified by the Python scripts in the repo root
- Instrument Serif, IBM Plex Mono and Inter via `@expo-google-fonts`

## Run it locally

```bash
npm install
npx expo start        # then: npm run android / npm run ios / npm run web
```

The app reads its Supabase project and embedder endpoint from `lib/config.ts` and `lib/supabase.ts`. Those files currently hold the author's own values, so point them at your own project before running a copy.

## Layout

| Path | What it is |
| --- | --- |
| `index.ts`, `App.tsx` | Entry point and app shell |
| `screens/` | One file per screen (Reveal, Verdict, Wall, Gallery, Feed, Discover, Settings...) |
| `lib/` | Auth, matching, pendants, social, notifications, Supabase client |
| `*.py` at the root | One-off edit scripts used while building the app, not part of it. `classify_corpus.py` is the real corpus ingestion and classification tooling |
| `assets/` | App icons and splash |

## Releases

No public release yet: no store listing, no downloadable build, no tags in this repo. Two builds have gone to closed testers, and that is all that has shipped.

## License

MIT.
