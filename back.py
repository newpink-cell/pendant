p = 'App.tsx'; s = open(p).read()

# remember where detail was opened from
s = s.replace("  const [openId, setOpenId] = useState", "  const [backTo, setBackTo] = useState<Screen>('tabs');\n  const [openId, setOpenId] = useState", 1)

# You-tab wall: record origin
s = s.replace("""        <Wall
          onBack={() => {}}
          onOpen={(id) => {
            setOpenId(id);
            setScreen('detail');
          }}
        />""",
"""        <Wall
          onBack={() => {}}
          onOpen={(id) => {
            setOpenId(id);
            setBackTo('tabs');
            setScreen('detail');
          }}
        />""", 1)

# standalone wall route: record origin
s = s.replace("""      <Wall
        onBack={home}
        onOpen={(id) => {
          setOpenId(id);
          setScreen('detail');
        }}
      />""",
"""      <Wall
        onBack={home}
        onOpen={(id) => {
          setOpenId(id);
          setBackTo('wall');
          setScreen('detail');
        }}
      />""", 1)

# detail back -> origin
s = s.replace("        onBack={() => setScreen('wall')}", "        onBack={() => setScreen(backTo)}", 1)

# hardware back -> origin
s = s.replace("""      if (screen === 'detail') {
        setScreen('wall');
        return true;
      }""",
"""      if (screen === 'detail') {
        setScreen(backTo);
        return true;
      }""", 1)

open(p, 'w').write(s); print('back fixed')