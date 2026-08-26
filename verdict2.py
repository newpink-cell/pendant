p = 'screens/Verdict.tsx'; s = open(p).read()

s = s.replace(
"import { darkroom, gallery, pigment, radius, space, tierOf, tiers, type as T } from '../theme';",
"import { darkroom, fonts, gallery, pigment, plaster, radius, space, tierOf, tiers, type as T } from '../theme';", 1)

# --- HUNG body ---
s = s.replace("""        <View style={styles.body}>
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>
              <Text style={[styles.chipText, { color: tier.onColor }]}>{tier.label}</Text>
            </View>
          )}
          <Text style={[styles.display, { color: gallery.ink }]}>
            No. {pad(seq ?? 0, 3)} hangs.
          </Text>
          {streak != null && streak > 0 && (
            <Text style={[styles.mono, { color: gallery.inkMuted }]}>
              DAY {pad(streak, 2)} · THE STREAK HOLDS
            </Text>
          )}
        </View>""",
"""        <View style={styles.body}>
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>
              <Text style={[styles.chipText, { color: tier.onColor }]}>
                {tier.label}{score != null ? ` · ${score}` : ''}
              </Text>
            </View>
          )}
          <Text style={[styles.big, { color: gallery.ink }]}>Hung.</Text>
          <Text style={[styles.acc, { color: plaster.p600 }]}>
            PENDANT No. {pad(seq ?? 0, 3)}
            {streak != null && streak > 0 ? ` — DAY ${streak}` : ''}
          </Text>
          <Text style={[styles.prose, { color: plaster.p600 }]}>
            {seq && seq > 1
              ? `It joins the wall beside ${seq - 1} other${seq - 1 === 1 ? '' : 's'}. The streak holds.`
              : 'It claims the wall. The streak begins.'}
          </Text>
        </View>""", 1)

# --- BURNED body ---
s = s.replace("""          <View style={styles.ember} />
          <Text style={[styles.display, { color: darkroom.ink }]}>Burned.</Text>
          <Text style={[styles.micro, { color: darkroom.inkMuted }]}>THE WALL KEEPS THE GAP</Text>
          {streak != null && streak > 0 && (
            <Text style={[styles.mono, { color: darkroom.inkMuted }]}>
              DAY {pad(streak, 2)} · THE STREAK HOLDS
            </Text>
          )}""",
"""          <View style={styles.ember} />
          <Text style={[styles.big, { color: darkroom.ink }]}>Burned.</Text>
          <Text style={[styles.acc, { color: plaster.p400 }]}>THE WALL KEEPS THE GAP</Text>
          <Text style={[styles.prose, { color: plaster.p400 }]}>
            Today's exposure is ash. Tomorrow's window is untouched, and the streak survives the fire.
          </Text>""", 1)

# --- type + ember to spec ---
s = s.replace("  display: { ...T.display },",
"""  display: { ...T.display },
  big: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 46, textAlign: 'center' },
  acc: { fontFamily: fonts.monoMed, fontSize: 12, lineHeight: 16, letterSpacing: 1, textAlign: 'center' },
  prose: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, textAlign: 'center' },""", 1)

s = s.replace("""  ember: {
    width: 64,
    height: 64,
    borderRadius: 32,""",
"""  ember: {
    width: 88,
    height: 88,
    borderRadius: 44,""", 1)

s = s.replace("  body: {\n    flex: 1,", "  body: {\n    flex: 1,\n    gap: space.x5,", 1)

open(p, 'w').write(s); print('verdict ok')