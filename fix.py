# ---------- App.tsx: strip redundant Home links; verdict gains share
p = 'App.tsx'; s = open(p).read()

old = """        <Pressable onPress={onWall} style={({ pressed }) => pressed && { opacity: 0.7 }}>
          <Text style={styles.wallLink}>{handle ? `@${handle} · ` : ''}THE WALL →</Text>
        </Pressable>
"""
if old in s:
    s = s.replace(old, ''); print('THE WALL link removed')
else:
    print('!! wall link anchor missed')

old = """        <Pressable onPress={onDiscover} hitSlop={10}>
          <Text style={styles.wallLink}>OTHER WALLS →</Text>
        </Pressable>
"""
if old in s:
    s = s.replace(old, ''); print('OTHER WALLS link removed')
else:
    print('!! other walls anchor missed')

# share origin: verdict or detail
if 'shareFrom' not in s:
    s = s.replace("  const [sharePendant, setSharePendant] = useState<any>(null);",
                  "  const [sharePendant, setSharePendant] = useState<any>(null);\n  const [shareFrom, setShareFrom] = useState<'detail' | 'verdict'>('detail');")
    s = s.replace("        onBack={() => setScreen('detail')}\n      />\n    );\n  }\n\n  if (screen === 'artwork'",
                  "        onBack={() => setScreen(shareFrom)}\n      />\n    );\n  }\n\n  if (screen === 'artwork'")
    s = s.replace("""        onShare={(full) => {
          setSharePendant(full);
          setScreen('share');
        }}""",
"""        onShare={(full) => {
          setSharePendant(full);
          setShareFrom('detail');
          setScreen('share');
        }}""")
    print('share origin state')

# verdict passes a share handler built from the reveal in hand
if 'onShare={() => {' not in s.split("screen === 'verdict'")[-1][:2000]:
    s = s.replace("""        onWall={() => setScreen('wall')}
        onGallery={home}""",
"""        onWall={() => setScreen('wall')}
        onGallery={home}
        onShare={() => {
          if (!reveal || !photoUri) return;
          setSharePendant({
            seq: verdict.seq ?? 0,
            status: 'hung',
            caption: null,
            artwork_artist: reveal.artist,
            artwork_title: reveal.title,
            artwork_date: reveal.date_display,
            artwork_url: artworkImageUri(reveal),
            score: reveal.score,
            tier: reveal.tier,
            photoUrl: photoUri,
          });
          setShareFrom('verdict');
          setScreen('share');
        }}""")
    print('verdict share wired')

open(p, 'w').write(s)

# ---------- Verdict.tsx: SHARE THE PAIR button on the hung state
p = 'screens/Verdict.tsx'; s = open(p).read()
s = s.replace("  onWall: () => void;", "  onWall: () => void;\n  onShare?: () => void;")
s = s.replace("  onWall,", "  onWall,\n  onShare,")
old = """          <Pressable
            onPress={onWall}
            style={({ pressed }) => [
              styles.cta,
              styles.ctaGhost,
              { borderColor: gallery.line },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.ctaText, { color: gallery.ink }]}>SEE YOUR WALL</Text>
          </Pressable>"""
new = """          {onShare && (
            <Pressable
              onPress={onShare}
              style={({ pressed }) => [
                styles.cta,
                { backgroundColor: gallery.ink },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={[styles.ctaText, { color: gallery.bg }]}>SHARE THE PAIR</Text>
            </Pressable>
          )}
""" + old
if old in s and 'SHARE THE PAIR' not in s:
    s = s.replace(old, new); print('verdict share button')
else:
    print('!! verdict button anchor missed or already present')
open(p, 'w').write(s)

# ---------- lib/social.ts: FeedRow carries user_id + following
p = 'lib/social.ts'; s = open(p).read()
s = s.replace("  reacted: boolean;\n  mine: boolean;",
              "  reacted: boolean;\n  mine: boolean;\n  user_id: string;\n  following: boolean;")
open(p, 'w').write(s); print('FeedRow extended')

# ---------- Feed.tsx: follow pill on every post that isn't yours
p = 'screens/Feed.tsx'; s = open(p).read()
s = s.replace("import { feed, FeedRow, toggleStroke } from '../lib/social';",
              "import { feed, FeedRow, toggleFollow, toggleStroke } from '../lib/social';")
if 'const followRow' not in s:
    s = s.replace("""  const stroke = async (r: FeedRow) => {""",
"""  const followRow = async (r: FeedRow) => {
    const next = !r.following;
    setRows((cur) =>
      (cur ?? []).map((x) => (x.user_id === r.user_id ? { ...x, following: next } : x)),
    );
    try {
      await toggleFollow(r.user_id, next);
    } catch {
      load();
    }
  };

  const stroke = async (r: FeedRow) => {""")
    print('followRow handler')
s = s.replace("""          onStroke={() => stroke(item)}
        />""",
"""          onStroke={() => stroke(item)}
          onFollow={() => followRow(item)}
        />""")
s = s.replace("""  onStroke,
}: {
  r: FeedRow;
  onOpen: () => void;
  onWall: () => void;
  onStroke: () => void;
}) {""",
"""  onStroke,
  onFollow,
}: {
  r: FeedRow;
  onOpen: () => void;
  onWall: () => void;
  onStroke: () => void;
  onFollow: () => void;
}) {""")
old = """        <Pressable onPress={onOpen} hitSlop={8}>
          <Text style={styles.actionText}>
            {r.notes} {r.notes === 1 ? 'NOTE' : 'NOTES'}
          </Text>
        </Pressable>
      </View>"""
new = """        <Pressable onPress={onOpen} hitSlop={8}>
          <Text style={styles.actionText}>
            {r.notes} {r.notes === 1 ? 'NOTE' : 'NOTES'}
          </Text>
        </Pressable>
        {!r.mine && (
          <Pressable onPress={onFollow} hitSlop={8} style={styles.followPill}>
            <Text style={[styles.actionText, r.following && styles.actionTextOn]}>
              {r.following ? 'FOLLOWING' : 'FOLLOW'}
            </Text>
          </Pressable>
        )}
      </View>"""
if old in s and 'followPill' not in s:
    s = s.replace(old, new)
    s = s.replace("  actionText: { ...T.micro, color: gallery.inkFaint },",
                  "  followPill: { marginLeft: 'auto' },\n  actionText: { ...T.micro, color: gallery.inkFaint },")
    print('follow pill')
else:
    print('!! follow pill anchor missed or present')
open(p, 'w').write(s)
print('DONE')