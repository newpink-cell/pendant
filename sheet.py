p = 'screens/RevealScreen.tsx'; s = open(p).read()

s = s.replace("import { Animated, Easing, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';",
              "import { Animated, Easing, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';", 1)

s = s.replace("  const [decided, setDecided] = useState(false);",
              "  const [decided, setDecided] = useState(false);\n  const [why, setWhy] = useState(false);\n  const sheet = useRef(new Animated.Value(0)).current;\n\n  const openWhy = () => {\n    setWhy(true);\n    Animated.timing(sheet, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();\n  };\n  const closeWhy = () => {\n    Animated.timing(sheet, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setWhy(false));\n  };", 1)

s = s.replace("          <Pressable onPress={onWhy} hitSlop={10} disabled={!onWhy}>",
              "          <Pressable onPress={openWhy} hitSlop={10}>", 1)

s = s.replace("      </ScrollView>\n    </SafeAreaView>",
"""      </ScrollView>

      <Modal visible={why} transparent animationType="none" onRequestClose={closeWhy}>
        <Pressable style={styles.scrim} onPress={closeWhy} />
        <Animated.View
          style={[
            styles.sheet,
            {
              opacity: sheet,
              transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }],
            },
          ]}
        >
          <View style={styles.grabber} />
          <Text style={styles.sheetTitle}>Why this pair</Text>
          <View style={styles.axes}>
            <Axis label="COMPOSITION" value={reveal.comp_score} color={tier.color} />
            <Axis label="PALETTE" value={reveal.palette_score} color={tier.color} />
            <Axis label="GESTURE" value={reveal.gesture_score} color={tier.color} />
          </View>
          <Text style={styles.sheetWhy}>{reveal.why}</Text>
          <Pressable onPress={closeWhy} style={styles.sheetClose} hitSlop={10}>
            <Text style={styles.sheetCloseText}>Close</Text>
          </Pressable>
        </Animated.View>
      </Modal>
    </SafeAreaView>""", 1)

s = s.replace("const styles = StyleSheet.create({",
"""function Axis({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.axis}>
      <View style={styles.axisHead}>
        <Text style={styles.axisLabel}>{label}</Text>
        <Text style={styles.axisValue}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({""", 1)

s = s.replace("""  burn: {""",
"""  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: darkroom.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
    paddingHorizontal: space.x5, paddingTop: space.x3, paddingBottom: space.x8, gap: space.x5,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: darkroom.line },
  sheetTitle: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 28, color: darkroom.ink },
  axes: { gap: space.x4 },
  axis: { gap: space.x1 },
  axisHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  axisLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: darkroom.inkFaint },
  axisValue: { fontFamily: fonts.monoMed, fontSize: 13, lineHeight: 18, color: darkroom.ink },
  track: { height: 6, backgroundColor: darkroom.line, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.sm },
  sheetWhy: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted },
  sheetClose: { alignItems: 'center' },
  sheetCloseText: { fontFamily: fonts.sansMed, fontSize: 13, lineHeight: 18, color: darkroom.inkMuted },

  burn: {""", 1)

open(p, 'w').write(s); print('sheet ok')