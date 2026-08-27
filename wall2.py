p = 'screens/Wall.tsx'; s = open(p).read()

s = s.replace(
"import { gallery, darkroom, pigment, radius, seam, space, type as T, tiers, tierOf } from '../theme';",
"import { fonts, gallery, darkroom, pigment, plaster, radius, seam, space, type as T, tiers, tierOf } from '../theme';", 1)

# counts
s = s.replace("  const hungCount = wall?.pendants.filter((p) => p.status === 'hung').length ?? 0;",
"""  const hungCount = wall?.pendants.filter((p) => p.status === 'hung').length ?? 0;
  const uncanny = wall?.pendants.filter((p) => p.tier === 'UNCANNY').length ?? 0;
  const topSeq = wall?.pendants.reduce((m, p) => Math.max(m, p.seq), 0) ?? 0;
  const room = Math.max(1, Math.ceil(topSeq / 30));
  const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'][room] ?? String(room);
  const since = (profile as (Profile & { created_at?: string }) | null)?.created_at;
  const sinceLabel = since
    ? new Date(since).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).toUpperCase()
    : null;""", 1)

# header
s = s.replace("""      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{profile?.display_name ?? '—'}</Text>
          {profile != null && profile.streak > 0 && (
            <View style={styles.dayChip}>
              <Text style={styles.dayChipText}>DAY {String(profile.streak).padStart(2, '0')}</Text>
            </View>
          )}
        </View>
        <Text style={styles.micro}>
          {profile ? `@${profile.handle} · ` : ''}
          {hungCount} HUNG
          {wall && wall.pendants.length !== hungCount
            ? ` · ${wall.pendants.length - hungCount} BURNED`
            : ''}
        </Text>
      </View>""",
"""      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerCol}>
            <Text style={styles.title} numberOfLines={1}>{profile?.display_name ?? '—'}</Text>
            <Text style={styles.curator}>
              {profile ? `@${profile.handle}` : ''}
              {sinceLabel ? ` · CURATOR SINCE ${sinceLabel}` : ''}
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(profile?.display_name || profile?.handle || '?').trim().charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat n={hungCount} label="PENDANTS" />
          <Stat n={uncanny} label="UNCANNY" />
          <Stat n={profile?.streak ?? 0} label="DAY STREAK" />
        </View>

        {topSeq > 0 && (
          <View style={styles.roomRow}>
            <Text style={styles.roomLabel}>
              ROOM {roman} — DAYS {(room - 1) * 30 + 1}–{room * 30} · HANGING NOW
            </Text>
            <View style={styles.roomRule} />
          </View>
        )}
      </View>""", 1)

# Stat component
s = s.replace("function HungTile({",
"""function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statN}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function HungTile({""", 1)

# tile: card + inset
s = s.replace("""      <View style={styles.labelRow}>
        <Text style={styles.labelNo}>No. {pad3(p.seq)}</Text>
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        {p.score != null && <Text style={styles.labelScore}>{p.score}</Text>}
      </View>
      <Text style={styles.labelArtist} numberOfLines={1}>
        {p.artwork_artist || p.artwork_title || 'UNKNOWN'}
      </Text>""",
"""      <View style={styles.labelRow}>
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        <Text style={styles.labelNo}>No. {pad3(p.seq)}</Text>
        {p.score != null && <Text style={styles.labelScore}>{p.score}</Text>}
      </View>
      <Text style={styles.labelArtist} numberOfLines={1}>
        {p.artwork_title || p.artwork_artist || 'Untitled'}
      </Text>""", 1)

# styles
s = s.replace("""  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.x3 },
  title: { ...T.display, color: gallery.ink },""",
"""  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.x3 },
  headerCol: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 36, color: gallery.ink },
  curator: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 18, color: plaster.p600 },

  stats: { flexDirection: 'row', marginTop: space.x4 },
  stat: { flex: 1, gap: 2 },
  statN: { fontFamily: fonts.monoMed, fontSize: 20, lineHeight: 24, letterSpacing: 0.4, color: gallery.ink },
  statLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },

  roomRow: { marginTop: space.x5, gap: space.x3 },
  roomLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },
  roomRule: { height: 1, backgroundColor: '#E3DCD1' },""", 1)

s = s.replace("  tile: { flex: 1, gap: space.x2 },",
"""  tile: {
    flex: 1, gap: space.x2, padding: 14,
    backgroundColor: gallery.surface, borderWidth: 1, borderColor: '#E3DCD1', borderRadius: radius.sm,
  },""", 1)

s = s.replace("""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.5,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },""",
"""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.46,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
  },""", 1)

s = s.replace("  labelNo: { ...T.micro, color: gallery.ink },",
"  labelNo: { fontFamily: fonts.monoMed, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: gallery.ink },", 1)
s = s.replace("  labelScore: { ...T.micro, color: gallery.inkFaint, marginLeft: 'auto' },",
"  labelScore: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400, marginLeft: 'auto' },", 1)
s = s.replace("  labelArtist: { ...T.micro, color: gallery.inkFaint },",
"  labelArtist: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: plaster.p600 },", 1)

s = s.replace("  grid: { padding: space.x5, gap: space.x5 },",
"  grid: { padding: space.x5, gap: space.x4 },", 1)

open(p, 'w').write(s); print('wall ok')