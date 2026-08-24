p = 'App.tsx'; s = open(p).read()
n = 0

# 1. type union
if "| 'contact';" not in s:
    s = s.replace("| 'post' | 'activity';", "| 'post' | 'activity' | 'contact';", 1); n += 1

# 2. import
if "import Contact from" not in s:
    L = s.split('\n')
    i = max(j for j, l in enumerate(L) if l.startswith('import '))
    L.insert(i + 1, "import Contact from './screens/Contact';")
    s = '\n'.join(L); n += 1

# 3. back-handler
if "screen === 'contact' ||" not in s:
    s = s.replace("        screen === 'viewfinder' ||",
                  "        screen === 'viewfinder' ||\n        screen === 'contact' ||", 1); n += 1

# 4. route
if "if (screen === 'contact')" not in s:
    a = "  if (screen === 'viewfinder') {"
    s = s.replace(a, "  if (screen === 'contact') {\n    return (\n      <Contact\n        onCancel={() => setScreen('home')}\n        onPick={(uri, r) => { setPhotoUri(uri); setReveal(r); setScreen('reveal'); }}\n      />\n    );\n  }\n\n" + a, 1); n += 1

# 5. prop type + destructure
if "onContact" not in s:
    s = s.replace("  onShoot: () => void;", "  onShoot: () => void;\n  onContact: () => void;", 1)
    s = s.replace("  onShoot,", "  onShoot,\n  onContact,", 1)
    s = s.replace("      onShoot={() => (win.state === 'open' && !spent ? setScreen('viewfinder') : undefined)}",
                  "      onShoot={() => (win.state === 'open' && !spent ? setScreen('viewfinder') : undefined)}\n      onContact={() => setScreen('contact')}", 1)
    s = s.replace("          onShoot={() => setScreen('viewfinder')}",
                  "          onShoot={() => setScreen('viewfinder')}\n          onContact={() => setScreen('contact')}")
    n += 1

# 6. the link
if 'contactLink' not in s:
    old = "        <Text style={styles.microFaint}>\n          {spent ? 'NO RETAKES' : live ? 'TAP TO EXPOSE' : 'THE SHUTTER WAITS'}\n        </Text>"
    s = s.replace(old, old + "\n        {live && (\n          <Pressable onPress={onContact} hitSlop={10}>\n            <Text style={styles.contactLink}>OR PICK FROM THE GALLERY · PRACTICE</Text>\n          </Pressable>\n        )}", 1)
    s = s.replace("  microFaint: { ...T.micro, color: darkroom.inkFaint },",
                  "  microFaint: { ...T.micro, color: darkroom.inkFaint },\n  contactLink: { ...T.micro, color: pigment.vermilion, textDecorationLine: 'underline', marginTop: 4 },", 1)
    n += 1

open(p, 'w').write(s); print('edits applied:', n)