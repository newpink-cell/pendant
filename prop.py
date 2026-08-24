p = 'App.tsx'; s = open(p).read()

if "import Contact" not in s:
    lines = s.split('\n')
    last = max(i for i, l in enumerate(lines) if l.startswith('import '))
    lines.insert(last + 1, "import Contact from './screens/Contact';")
    s = '\n'.join(lines); print('import ok')

if "screen === 'contact'" not in s:
    a = "  if (screen === 'viewfinder') {"
    s = s.replace(a, """  if (screen === 'contact') {
    return (
      <Contact
        onCancel={() => setScreen('home')}
        onPick={(uri, r) => { setPhotoUri(uri); setReveal(r); setScreen('reveal'); }}
      />
    );
  }

""" + a, 1); print('route ok')

s = s.replace("        screen === 'viewfinder' ||",
              "        screen === 'viewfinder' ||\n        screen === 'contact' ||", 1)

old = """        <Text style={styles.microFaint}>
          {spent ? 'NO RETAKES' : live ? 'TAP TO EXPOSE' : 'THE SHUTTER WAITS'}
        </Text>"""
if 'contactLink' not in s and old in s:
    s = s.replace(old, old + """
        {live && (
          <Pressable onPress={() => setScreen('contact')} hitSlop={10}>
            <Text style={styles.contactLink}>OR PICK FROM THE GALLERY · PRACTICE</Text>
          </Pressable>
        )}""", 1)
    s = s.replace("  microFaint: { ...T.micro, color: darkroom.inkFaint },",
        "  microFaint: { ...T.micro, color: darkroom.inkFaint },\n  contactLink: { ...T.micro, color: pigment.vermilion, textDecorationLine: 'underline', marginTop: 4 },", 1)
    print('link ok')

open(p,'w').write(s); print('done')