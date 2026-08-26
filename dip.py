p = 'screens/Verdict.tsx'; s = open(p).read()

# expo-image
if "from 'expo-image'" not in s:
    s = s.replace("import { SafeAreaView } from 'react-native-safe-area-context';",
                  "import { SafeAreaView } from 'react-native-safe-area-context';\nimport { Image } from 'expo-image';", 1)

# props
s = s.replace("  score?: number | null;\n  seq?: number | null;",
              "  score?: number | null;\n  photoUri?: string | null;\n  artworkUri?: string | null;\n  seq?: number | null;", 1)
s = s.replace("  score,\n  seq,", "  score,\n  photoUri,\n  artworkUri,\n  seq,", 1)

# the pair, above the chip
s = s.replace("""        <View style={styles.body}>
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>""",
"""        <View style={styles.body}>
          {!!photoUri && !!artworkUri && (
            <View style={styles.pair}>
              <Image source={{ uri: photoUri }} style={styles.pairHalf} contentFit="cover" transition={220} cachePolicy="memory-disk" />
              <View style={styles.pairSeam} />
              <Image source={{ uri: artworkUri }} style={styles.pairHalf} contentFit="cover" transition={220} cachePolicy="memory-disk" />
            </View>
          )}
          {tier && (
            <View style={[styles.chip, { backgroundColor: tier.color }]}>""", 1)

# styles
s = s.replace("  chip: { paddingHorizontal: space.x3,",
"""  pair: {
    flexDirection: 'row', width: 240, height: 160,
    backgroundColor: plaster.p300, overflow: 'hidden',
  },
  pairHalf: { flex: 1, height: '100%', backgroundColor: plaster.p300 },
  pairSeam: { width: 2, backgroundColor: gallery.bg },

  chip: { paddingHorizontal: space.x3,""", 1)

open(p, 'w').write(s); print('diptych ok')