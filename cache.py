import re

# 1. week-long TTL everywhere
for f in ['lib/social.ts', 'lib/pendants.ts']:
    s = open(f).read()
    s2 = s.replace('3600', '604800')
    if s2 != s: open(f, 'w').write(s2); print('ttl', f)

# 2. memoise signed urls so the same path returns the same url
p = 'lib/social.ts'; s = open(p).read()
if '_signCache' not in s:
    s = s.replace("async function signPhotos<T extends { photo_path: string | null; photoUrl?: string }>(rows: T[]) {\n  const paths = rows.map((r) => r.photo_path).filter(Boolean) as string[];\n  if (!paths.length) return rows;",
"const _signCache = new Map<string, { url: string; at: number }>();\nconst _TTL_MS = 6 * 24 * 3600 * 1000;\n\nasync function signPhotos<T extends { photo_path: string | null; photoUrl?: string }>(rows: T[]) {\n  const now = Date.now();\n  const all = rows.map((r) => r.photo_path).filter(Boolean) as string[];\n  const paths = all.filter((p) => {\n    const c = _signCache.get(p);\n    return !c || now - c.at > _TTL_MS;\n  });\n  if (!paths.length) {\n    for (const r of rows) if (r.photo_path) r.photoUrl = _signCache.get(r.photo_path)?.url;\n    return rows;\n  }", 1)
    s = s.replace("  for (const x of data ?? []) if (x.signedUrl && x.path) map[x.path] = x.signedUrl;",
"  for (const x of data ?? []) if (x.signedUrl && x.path) { map[x.path] = x.signedUrl; _signCache.set(x.path, { url: x.signedUrl, at: now }); }", 1)
    s = s.replace("  for (const r of rows) if (r.photo_path) r.photoUrl = map[r.photo_path];",
"  for (const r of rows) if (r.photo_path) r.photoUrl = map[r.photo_path] ?? _signCache.get(r.photo_path)?.url;", 1)
    open(p, 'w').write(s); print('memo ok')

# 3. disk cache on the wall images
p = 'screens/Wall.tsx'; s = open(p).read()
s =