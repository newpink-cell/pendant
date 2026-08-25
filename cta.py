p = 'screens/Verdict.tsx'; s = open(p).read()

# --- HUNG: wall becomes primary, gallery becomes ghost ---
s = s.replace("""          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.bg }]}>
              SEE OTHER PENDANTS OF THE DAY
            </Text>
          </Pressable>""",
"""          <Pressable
            onPress={onWall}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.bg }]}>SEE YOUR WALL</Text>
          </Pressable>""", 1)

s = s.replace("""          <Pressable
            onPress={onWall}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: gallery.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.ink }]}>SEE YOUR WALL</Text>
          </Pressable>""",
"""          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: gallery.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.inkMuted }]}>SEE OTHER PENDANTS</Text>
          </Pressable>""", 1)

# --- BURNED: darkroom becomes primary, gallery becomes ghost ---
s = s.replace("""          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: pigment.vermilion },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.ink }]}>
              SEE OTHER PENDANTS OF THE DAY
            </Text>
          </Pressable>
          <Pressable
            onPress={onHome}""",
"""          <Pressable
            onPress={onHome}""", 1)

s = s.replace("""            <Text style={[styles.ctaText, { color: darkroom.ink }]}>RETURN TO THE DARKROOM</Text>
          </Pressable>""",
"""            <Text style={[styles.ctaText, { color: darkroom.ink }]}>RETURN TO THE DARKROOM</Text>
          </Pressable>
          <Pressable
            onPress={onGallery}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: darkroom.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: darkroom.inkMuted }]}>SEE OTHER PENDANTS</Text>
          </Pressable>""", 1)

open(p, 'w').write(s); print('verdict ok')

# --- strip the dead prop from Reveal ---
q = 'screens/RevealScreen.tsx'; r = open(q).read()
r = r.replace("  onDiscover,\n", "", 1)
r = r.replace("  onDiscover?: () => void;\n", "", 1)
open(q, 'w').write(r); print('reveal cleaned')