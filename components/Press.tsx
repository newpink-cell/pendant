import React, { useRef } from 'react';
import { Animated, Easing, Pressable, ViewStyle, StyleProp } from 'react-native';

export default function Press({
  onPress,
  style,
  children,
  scaleTo = 0.98,
  disabled,
}: {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  scaleTo?: number;
  disabled?: boolean;
}) {
  const v = useRef(new Animated.Value(0)).current;
  const to = (t: number) =>
    Animated.timing(v, {
      toValue: t,
      duration: t ? 90 : 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => to(1)}
      onPressOut={() => to(0)}
      disabled={disabled}
    >
      <Animated.View
        style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, scaleTo] }) }] }]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}