import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { DS } from '@/constants/theme';

export function GradientCard({
  children,
  style,
  innerStyle,
  borderWidth = 1.5,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  innerStyle?: ViewStyle;
  borderWidth?: number;
}) {
  return (
    <LinearGradient
      colors={DS.gradient.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.border, { padding: borderWidth, borderRadius: DS.radius.lg }, style]}
    >
      <View style={[styles.inner, innerStyle]}>{children}</View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  border: {},
  inner: {
    backgroundColor: DS.colors.surface,
    borderRadius: DS.radius.lg - 2,
    overflow: 'hidden',
  },
});
