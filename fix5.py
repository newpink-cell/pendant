# --- 1. Wall: gear icon in header, accept onSettings ---
p = 'screens/Wall.tsx'; s = open(p).read()

s = s.replace("export default function Wall({ onBack, onOpen }: { onBack: () => void; onOpen: (id: string) => void }) {",
"export default function Wall({ onBack, onOpen, onSettings }: { onBack: () => void; onOpen: (id: string) => void; onSettings?: () => void }) {", 1)

s = s.replace("""          <View style={styles.avatar}>""",
"""          {!!onSettings && (
            <Pressable onPress={onSettings} hitSlop={10} style={styles.gear}>
              <View style={styles.gearRing} />
              <View style={styles.gearCore} />
            </Pressable>
          )}
          <View style={styles.avatar}>""", 1)

s = s.replace("  avatar: { width: 52,",
"""  gear: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  gearRing: { position: 'absolute', width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: plaster.p500 },
  gearCore: { width: 6, height: 6, borderRadius: 3, backgroundColor: plaster.p500 },
  avatar: { width: 52,""", 1)

# --- 2. remove the darkroom footer link ---
s = s.replace("""      <View style={styles.wallFoot}>
        <Pressable onPress={onBack} style={({ pressed }) => pressed && { opacity: 0.7 }}>
          <Text style={[styles.micro, styles.underline]}>BACK TO THE DARKROOM</Text>
        </Pressable>
      </View>
""", "", 1)

open(p, 'w').write(s); print('wall ok')

# --- 3. App: drop Home's SETTINGS, wire Wall's ---
q = 'App.tsx'; a = open(q).read()

a = a.replace("""        <Pressable onPress={onSettings} hitSlop={10}>
          <Text style={styles.microFaint}>SETTINGS</Text>
        </Pressable>
""", "", 1)

a = a.replace("""        <Wall
          onBack={() => {}}""",
"""        <Wall
          onSettings={() => setScreen('settings')}
          onBack={() => {}}""", 1)

open(q, 'w').write(a); print('app ok')