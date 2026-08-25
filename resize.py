p = 'lib/pendants.ts'; s = open(p).read()

if 'ImageManipulator' not in s:
    L = s.split('\n')
    i = max(j for j, l in enumerate(L) if l.startswith('import '))
    L.insert(i + 1, "import * as ImageManipulator from 'expo-image-manipulator';")
    s = '\n'.join(L)

s = s.replace("""  const base64 = await FileSystem.readAsStringAsync(photoUri, {
    encoding: FileSystem.EncodingType.Base64,
  });""",
"""  const small = await ImageManipulator.manipulateAsync(
    photoUri,
    [{ resize: { width: 1600 } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );
  const base64 = small.base64!;""", 1)

open(p, 'w').write(s); print('done')