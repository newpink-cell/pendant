p = 'screens/Discover.tsx'; s = open(p).read()

s = s.replace("import { recentPublic, RecentRow } from '../lib/pendants';",
              "import { feed, FeedRow, toggleFollow } from '../lib/social';", 1)

s = s.replace("  const [rows, setRows] = useState<RecentRow[] | null>(null);",
              "  const [rows, setRows] = useState<FeedRow[] | null>(null);", 1)

s = s.replace("    recentPublic()", "    feed(24, 'all')", 1)

# follow handler
s = s.replace("  const search = () => {",
"""  const followRow = async (r: FeedRow) => {
    const next = !r.following;
    setRows((cur) => (cur ?? []).map((x) => (x.user_id === r.user_id ? { ...x, following: next } : x)));
    try {
      await toggleFollow(r.user_id, next);
    } catch {
      load();
    }
  };

  const search = () => {""", 1)

s = s.replace("renderItem={({ item }) => <Card r={item} onPress={() => onOpenWall(item.handle)} />}",
              "renderItem={({ item }) => <Card r={item} onPress={() => onOpenWall(item.handle)} onFollow={() => followRow(item)} />}", 1)

s = s.replace("function Card({ r, onPress }: { r: RecentRow; onPress: () => void }) {",
              "function Card({ r, onPress, onFollow }: { r: FeedRow; onPress: () => void; onFollow: () => void }) {", 1)

# the pill, under the label
s = s.replace("""      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>“{r.caption}”</Text>
      )}""",
"""      {!!r.caption && (
        <Text style={styles.caption} numberOfLines={2}>“{r.caption}”</Text>
      )}
      {!r.mine && (
        <Pressable onPress={onFollow} hitSlop={8} style={styles.followRow}>
          <Text style={[styles.followText, r.following && styles.followOn]}>
            {r.following ? 'FOLLOWING' : 'FOLLOW'}
          </Text>
        </Pressable>
      )}""", 1)

s = s.replace("  caption: { fontFamily: fonts.sans,",
"""  followRow: { alignSelf: 'flex-start', marginTop: space.x1 },
  followText: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: plaster.p400 },
  followOn: { color: pigment.vermilion },

  caption: { fontFamily: fonts.sans,""", 1)

open(p, 'w').write(s); print('discover follow ok')