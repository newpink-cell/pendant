p = 'App.tsx'; s = open(p).read()

# import
if "import Contact" not in s:
    lines = s.split('\n')
    last = max(i for i, l in enumerate(lines) if l.startswith('import '))
    lines.insert(last + 1, "import Contact from './screens/Contact';")
    s = '\n'.join(lines)
    print('import')

# route union
s = s.replace("| 'tabs' | 'post' | 'activity' | 'whypair';",
              "| 'tabs' | 'post' | 'activity' | 'whypair' | 'contact';")

# route: picking a frame drops you into the normal loop at the reveal
anchor = "  if (screen === 'viewfinder') {"
if "screen === 'contact'" not in s:
    s = s.replace(anchor, """  if (screen === 'contact') {
    return (
      <Contact
        onCancel={home}
        onPick={(uri, r) => {
          setPhotoUri(uri);
          setReveal(r);
          setScreen('reveal');
        }}
      />
    );
  }

""" + anchor)
    print('contact route')

# entry point: under the shutter caption on Home
s = s.replace("  onActivity: () => void;\n  unread: boolean;\n}) {",
              "  onActivity: () => void;\n  unread: boolean;\n  onContact: () => void;\n}) {")
s = s.replace("  onActivity,\n  unread,\n}: {", "  onActivity,\n  unread,\n  onContact,\n}: {")

old = """        <Text style={styles.microFaint}>
          {spent ? 'NO RETAKES' : live ? 'TAP TO EXPOSE' : 'THE SHUTTER WAITS'}
        </Text>"""
new = old + """
        {live && (
          <Pressable onPress={onContact} hitSlop={10}>
            <Text style={styles.contactLink}>OR PICK FROM THE GALLERY · PRACTICE</Text>
          </Pressable>
        )}"""
if 'contactLink' not in s:
    s = s.replace(old, new, 1)
    s = s.replace("  microFaint: { ...T.micro, color: darkroom.inkFaint },",
                  "  microFaint: { ...T.micro, color: darkroom.inkFaint },\n  contactLink: { ...T.micro, color: pigment.vermilion, textDecorationLine: 'underline', marginTop: 4 },",
                  1)
    print('home entry')

# pass the prop
s = s.replace("""          onActivity={() => {
            setUnread(false);
            AsyncStorage.setItem('pendant.activity.seen', String(Date.now()));
            setScreen('activity');
          }}
          unread={unread}""",
"""          onActivity={() => {
            setUnread(false);
            AsyncStorage.setItem('pendant.activity.seen', String(Date.now()));
            setScreen('activity');
          }}
          unread={unread}
          onContact={() => setScreen('contact')}""")

# back handler: contact escapes home
s = s.replace("        screen === 'viewfinder' ||", "        screen === 'viewfinder' ||\n        screen === 'contact' ||")

open(p, 'w').write(s)
print('wired')