p = 'screens/PostDetail.tsx'; s = open(p).read()

s = s.replace("import React, { useCallback, useEffect, useState } from 'react';",
              "import React, { useCallback, useEffect, useRef, useState } from 'react';", 1)
s = s.replace("  KeyboardAvoidingView,", "  Animated,\n  Easing,\n  KeyboardAvoidingView,\n  Modal,", 1)
s = s.replace("import { gallery, pigment, radius, seam, space, tierOf, tiers, type as T } from '../theme';",
              "import { fonts, gallery, pigment, plaster, radius, seam, space, tierOf, tiers, type as T } from '../theme';", 1)

# lightbox state
s = s.replace("  const [error, setError] = useState<string | null>(null);",
"""  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const fade = useRef(new Animated.Value(0)).current;

  const openZoom = (uri?: string | null) => {
    if (!uri) return;
    setZoom(uri);
    Animated.timing(fade, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  const closeZoom = () => {
    Animated.timing(fade, { toValue: 0, duration: 180, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setZoom(null));
  };""", 1)

# header: avatar row
s = s.replace("""              <Pressable onPress={() => onOpenWall(p.handle)}>
                <Text style={styles.who}>{p.display_name || `@${p.handle}`}</Text>
                <Text style={styles.sub}>
                  PENDANT No. {String(p.seq).padStart(3, '0')} · {ago(p.created_at)} AGO
                </Text>
              </Pressable>""",
"""              <Pressable style={styles.whoRow} onPress={() => onOpenWall(p.handle)}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(p.display_name || p.handle || '?').trim().charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.whoCol}>
                  <Text style={styles.who} numberOfLines={1}>{p.display_name || `@${p.handle}`}</Text>
                  <Text style={styles.sub}>
                    No. {String(p.seq).padStart(3, '0')} · {ago(p.created_at)} AGO
                  </Text>
                </View>
                {tier && (
                  <Text style={[styles.verdict, { color: tier.color }]}>
                    {p.score}% · {tier.label}
                  </Text>
                )}
              </Pressable>""", 1)

# tappable halves
s = s.replace("""              <View style={styles.diptych}>
                <Image source={p.photoUrl} style={styles.half} contentFit="cover" />
                <View style={{ width: seam, backgroundColor: gallery.bg }} />
                <Image source={p.artwork_url ?? undefined} style={styles.half} contentFit="cover" />
              </View>""",
"""              <View style={styles.diptych}>
                <Pressable style={styles.half} onPress={() => openZoom(p.photoUrl)}>
                  <Image source={p.photoUrl} style={styles.fill} contentFit="cover" cachePolicy="memory-disk" />
                </Pressable>
                <View style={styles.seam} />
                <Pressable style={styles.half} onPress={() => openZoom(p.artwork_url)}>
                  <Image source={p.artwork_url ?? undefined} style={styles.fill} contentFit="cover" cachePolicy="memory-disk" />
                </Pressable>
              </View>
              <Text style={styles.tapHint}>TAP EITHER SIDE TO ENLARGE</Text>""", 1)

# label block: drop the duplicated verdict, italic serif
s = s.replace("""                <Text style={styles.labelTitle}>After {p.artwork_artist || 'unknown hand'}</Text>
                <Text style={styles.labelLine}>{p.artwork_title}</Text>
                {tier && (
                  <Text style={[styles.verdict, { color: tier.color }]}>
                    {p.score} · {tier.label}
                  </Text>
                )}""",
"""                <Text style={styles.labelTitle}>After {p.artwork_artist || 'an unknown hand'}</Text>
                <Text style={styles.labelLine}>{p.artwork_title}</Text>""", 1)

# the lightbox
s = s.replace("      </KeyboardAvoidingView>\n    </SafeAreaView>",
"""      </KeyboardAvoidingView>

      <Modal visible={!!zoom} transparent animationType="none" onRequestClose={closeZoom}>
        <Animated.View style={[styles.zoomRoot, { opacity: fade }]}>
          <Pressable style={styles.zoomFill} onPress={closeZoom}>
            {!!zoom && <Image source={zoom} style={styles.zoomImg} contentFit="contain" cachePolicy="memory-disk" />}
          </Pressable>
          <Pressable onPress={closeZoom} hitSlop={12} style={styles.zoomClose}>
            <Text style={styles.zoomCloseText}>CLOSE</Text>
          </Pressable>
        </Animated.View>
      </Modal>
    </SafeAreaView>""", 1)

# styles
s = s.replace("  who: { ...T.label, color: gallery.ink },\n  sub: { ...T.micro, color: gallery.inkFaint },",
"""  whoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.x3 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: plaster.p200, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 13, color: plaster.p600 },
  whoCol: { flex: 1, gap: 1 },
  who: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: gallery.ink },
  sub: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: plaster.p400 },""", 1)

s = s.replace("""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.6,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: gallery.raised,
  },
  half: { flex: 1, backgroundColor: gallery.raised },""",
"""  diptych: {
    flexDirection: 'row',
    aspectRatio: 1.63,
    borderWidth: 2,
    borderColor: plaster.p900,
    backgroundColor: plaster.p900,
    overflow: 'hidden',
  },
  half: { flex: 1, height: '100%' },
  fill: { width: '100%', height: '100%', backgroundColor: gallery.raised },
  seam: { width: seam, backgroundColor: plaster.p900 },
  tapHint: { fontFamily: fonts.mono, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400, textAlign: 'center' },

  zoomRoot: { flex: 1, backgroundColor: 'rgba(14,13,11,0.96)' },
  zoomFill: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.x4 },
  zoomImg: { width: '100%', height: '100%' },
  zoomClose: { position: 'absolute', top: 52, right: 24 },
  zoomCloseText: { fontFamily: fonts.monoMed, fontSize: 10, letterSpacing: 1.4, color: plaster.p50 },""", 1)

s = s.replace("  labelTitle: { ...T.title, fontSize: 20, lineHeight: 24, color: gallery.ink },",
"  labelTitle: { fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: gallery.ink },", 1)

s = s.replace("  verdict: { ...T.micro, marginTop: space.x1 },",
"  verdict: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 1, marginTop: 3 },", 1)

s = s.replace("  caption: { ...T.bodySm, color: gallery.inkMuted },",
"  caption: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: gallery.ink },", 1)

open(p, 'w').write(s); print('postdetail ok')