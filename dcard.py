p = 'screens/Discover.tsx'; s = open(p).read()

s = s.replace(
"import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';",
"import { fonts, gallery, pigment, plaster, radius, seam, space, tierOf, tiers, type as T } from '../theme';", 1)

s = s.replace("""      <View style={styles.cardTop}>
        <Text style={styles.who}>{r.display_name || `@${r.handle}`}</Text>
        <Text style={styles.no}>No. {String(r.seq).padStart(3, '0')}</Text>
      </View>""",
"""      <View style={styles.cardTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(r.display_name || r.handle || '?').trim().charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.cardWho}>
          <Text style={styles.who} numberOfLines={1}>{r.display_name || `@${r.handle}`}</Text>
          <Text style={styles.no}>No. {String(r.seq).padStart(3, '0')}</Text>
        </View>
        {tier && r.score != null && (
          <Text style={[styles.verdict, { color: tier.color }]}>
            {r.score}% · {tier.label}
          </Text>
        )}
      </View>""", 1)

s = s.replace("        <View style={{ width: seam, backgroundColor: gallery.bg }} />",
              "        <View style={styles.seam} />", 1)

s = s.replace("""      <View style={styles.cardFoot}>
        <Text style={styles.labelArtist} numberOfLines={1}>
          After {r.artwork_artist || 'unknown hand'}
        </Text>
        {tier && <View style={[styles.tierDot, { backgroundColor: tier.color }]} />}
        {r.score != null && <Text style={styles.score}>{r.score}</Text>}
      </View>""",
"""      <Text style={styles.labelArtist} numberOfLines={1}>
        After {r.artwork_artist || 'an unknown hand'}
      </Text>""", 1)

# caption after the label, matching S4.01 order
s = s.replace("""      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>
          “{r.caption}”
        </Text>
      )}

      <Text style={styles.labelArtist}""",
"""      <Text style={styles.labelArtist}""", 1)
s = s.replace("""        After {r.artwork_artist || 'an unknown hand'}
      </Text>""",
"""        After {r.artwork_artist || 'an unknown hand'}
      </Text>
      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>“{r.caption}”</Text>
      )}""", 1)

s = s.replace("  list: { padding: space.x5, gap: space.x6 },", "  list: { padding: space.x5, gap: space.x4 },", 1)

s = s.replace("""  card: { gap: space.x2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  who: { ...T.label, color: gallery.ink },
  no: { ...T.micro, color: gallery.inkFaint },""",
"""  card: {
    backgroundColor: gallery.surface,
    borderWidth: 1,
    borderColor: '#E3DCD1',
    borderRadius: radius.sm,
    padding: 15,
    gap: space.x3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.x3 },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 13, color: plaster.p600 },
  cardWho: { flex: 1, gap: 1 },
  who: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: gallery.ink },
  no: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },
  verdict: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, marginTop: 3 },""", 1)

s = s.replace("""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.7,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },""",
"""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.63,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
  },
  seam: { width: seam, backgroundColor: plaster.p900 },""", 1)

s = s.replace("  caption: { ...T.bodySm, color: gallery.inkMuted },",
"  caption: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: gallery.ink },", 1)

s = s.replace("  labelArtist: { ...T.micro, color: gallery.inkFaint, flex: 1 },",
"""  labelArtist: {
    fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26,
    letterSpacing: -0.2, color: gallery.ink,
  },""", 1)

open(p, 'w').write(s); print('discover ok')