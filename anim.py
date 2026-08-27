import re

FADE = '''
function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const v = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 380,
      delay: Math.min(i, 6) * 55,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, i]);
  return (
    <Animated.View
      style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}
    >
      {children}
    </Animated.View>
  );
}
'''

for f, item_old, item_new in [
    ('screens/Feed.tsx',
     "      renderItem={({ item }) => (\n        <Post",
     "      renderItem={({ item, index }) => (\n        <Rise i={index}><Post"),
    ('screens/Discover.tsx',
     "renderItem={({ item }) => <Card r={item} onPress={() => onOpenWall(item.handle)} onFollow={() => followRow(item)} />}",
     "renderItem={({ item, index }) => (\n            <Rise i={index}>\n              <Card r={item} onPress={() => onOpenWall(item.handle)} onFollow={() => followRow(item)} />\n            </Rise>\n          )}"),
]:
    s = open(f).read()
    if 'Animated' not in s.split('from \'react-native\'')[0]:
        s = re.sub(r"import \{\n?", "import {\n  Animated,\n  Easing,\n", s, count=1)
    s = s.replace(item_old, item_new, 1)
    if f.endswith('Feed.tsx'):
        s = s.replace("          onFollow={() => followRow(item)}\n        />\n      )}",
                      "          onFollow={() => followRow(item)}\n        /></Rise>\n      )}", 1)
    if 'function Rise' not in s:
        s = s.replace('const styles = StyleSheet.create({', FADE + '\nconst styles = StyleSheet.create({', 1)
    open(f, 'w').write(s)
    print('animated', f)