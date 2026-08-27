# --- Shell: accept index from parent ---
p = 'screens/Shell.tsx'; s = open(p).read()

s = s.replace("""  onShoot,
  renderHome,""", """  onShoot,
  index,
  onIndex,
  renderHome,""", 1)

s = s.replace("""  onShoot: () => void;
  renderHome: () => React.ReactNode;""", """  onShoot: () => void;
  index: number;
  onIndex: (i: number) => void;
  renderHome: () => React.ReactNode;""", 1)

s = s.replace("  const [index, setIndex] = useState(HOME_INDEX);",
              "  const setIndex = onIndex;", 1)

open(p, 'w').write(s); print('shell ok')

# --- App: own it, map to tab names ---
q = 'App.tsx'; a = open(q).read()

a = a.replace("""    <Shell
      live={win.state === 'open' && !spent}""",
"""    <Shell
      index={tab === 'gallery' ? 0 : tab === 'you' ? 2 : 1}
      onIndex={(i) => setTab(i === 0 ? 'gallery' : i === 2 ? 'you' : 'home')}
      live={win.state === 'open' && !spent}""", 1)

open(q, 'w').write(a); print('app ok')