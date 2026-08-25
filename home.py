p = 'App.tsx'; s = open(p).read()
n = 0

if 'dateLine' not in s:
    s = s.replace("  return (\n    <SafeAreaView style={styles.root}>",
"""  const dateLine = new Date()
    .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();

  return (
    <SafeAreaView style={styles.root}>""", 1); n += 1

s = s.replace("""        <Text style={styles.wordmark}>PENDANT</Text>
        <Text style={styles.microMuted}>ONE EXPOSURE A DAY</Text>""",
"""        <Text style={styles.dateLine}>{dateLine}</Text>""", 1)

s = s.replace("""        <Text style={[styles.micro, { color: live ? pigment.vermilion : darkroom.inkFaint }]}>
          {status}
        </Text>
        <Text style={styles.countdown}>{spent ? '——:——:——' : win.label}</Text>
        <Text style={styles.microFaint}>{win.state === 'offline' && !spent ? '' : under}</Text>""",
"""        <Text style={styles.headline}>{status === 'THE WINDOW IS OPEN' ? 'The window\\nis open.' : status === 'TODAY IS SPENT' ? 'Today is\\nspent.' : 'The shutter\\nwaits.'}</Text>
        <Text style={styles.headlineSub}>
          {live ? 'What does today look like?' : 'The light will come back.'}
        </Text>
        <View style={styles.countBlock}>
          <Text style={styles.dataL}>{spent ? '——:——:——' : win.label}</Text>
          <Text style={styles.dataLabel}>{win.state === 'offline' && !spent ? '' : under}</Text>
        </View>""", 1)

s = s.replace("""          {spent ? 'NO RETAKES' : live ? 'TAP TO EXPOSE' : 'THE SHUTTER WAITS'}""",
"""          {spent ? 'NO RETAKES' : live ? 'OPEN THE CAMERA' : 'THE SHUTTER WAITS'}""", 1)

if 'footRule' not in s:
    s = s.replace("""  homeFoot: { alignItems: 'center', paddingBottom: space.x6, gap: space.x2 },""",
"""  homeFoot: { paddingBottom: space.x6, paddingHorizontal: space.x5, gap: space.x4 },
  footRule: { height: 1, backgroundColor: darkroom.hairline },
  footRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateLine: { ...T.micro, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: darkroom.inkFaint, textAlign: 'center' },
  headline: { fontFamily: fonts.serif, fontSize: 48, lineHeight: 50, letterSpacing: -1.6, color: darkroom.ink, textAlign: 'center' },
  headlineSub: { fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: darkroom.inkMuted, textAlign: 'center', marginTop: space.x3 },
  countBlock: { alignItems: 'center', marginTop: space.x7, gap: space.x1 },
  dataL: { fontFamily: fonts.monoMed, fontSize: 20, lineHeight: 24, letterSpacing: 0.4, color: darkroom.ink },
  dataLabel: { fontFamily: fonts.monoMed, fontSize: 10, lineHeight: 12, letterSpacing: 1.4, color: darkroom.inkFaint },""", 1); n += 1

open(p, 'w').write(s); print('edits:', n)