p = 'screens/Nav.tsx'
s = open(p).read()

# tab type back to tonight's shape
s = s.replace("export type Tab = 'feed' | 'discover' | 'activity' | 'you';",
              "export type Tab = 'gallery' | 'you';")

# 'none' state for the countdown page
s = s.replace("  active: Tab;\n  live: boolean;", "  active: Tab | 'none';\n  live: boolean;")
s = s.replace("  active: Tab;\n  onTab: (t: Tab) => void;",
              "  active: Tab | 'none';\n  onTab: (t: Tab) => void;")

# items: gallery replaces feed+discover, activity gone (it's the bell now)
s = s.replace("""      <Item label="Wall" tab="feed" active={active} onTab={onTab} />
      <Item label="Discover" tab="discover" active={active} onTab={onTab} />""",
"""      <Item label="Gallery" tab="gallery" active={active} onTab={onTab} />""")
s = s.replace('      <Item label="Activity" tab="activity" active={active} onTab={onTab} dot={unread} />\n', '')

# glyphs to match
s = s.replace("        {tab === 'feed' && <FrameGlyph c={c} />}\n        {tab === 'discover' && <LensGlyph c={c} />}",
              "        {tab === 'gallery' && <FrameGlyph c={c} />}")
s = s.replace("        {tab === 'activity' && <BellGlyph c={c} />}\n", '')

open(p, 'w').write(s)
print('Nav restored to gallery/you with none state, shutter untouched')