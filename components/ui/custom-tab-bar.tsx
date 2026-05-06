import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, ScanBarcode, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DS } from '@/constants/theme';

const TAB_ICONS = {
  index: Home,
  scanner: ScanBarcode,
  admin: Users,
} as const;

const TAB_LABELS: Record<string, string> = {
  index: 'Início',
  scanner: 'Scanner',
  admin: 'Usuários',
};

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.pill}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const Icon = TAB_ICONS[route.name as keyof typeof TAB_ICONS];

          function onPress() {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          }

          return (
            <Pressable key={route.key} style={styles.tab} onPress={onPress}>
              {focused ? (
                <LinearGradient
                  colors={DS.gradient.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.activeTab}
                >
                  {Icon && <Icon size={20} color="#fff" strokeWidth={2.5} />}
                  <Text style={styles.activeLabel}>{TAB_LABELS[route.name]}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.inactiveTab}>
                  {Icon && <Icon size={22} color={DS.colors.textMuted} strokeWidth={1.8} />}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    backgroundColor: DS.colors.beige,
    borderRadius: DS.radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 8,
    gap: 4,
    borderWidth: 1.5,
    borderColor: DS.colors.beigeBorder,
  },
  tab: {
    borderRadius: DS.radius.pill,
    overflow: 'hidden',
  },
  activeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: DS.radius.pill,
  },
  activeLabel: {
    color: '#fff',
    fontSize: 14,
    fontFamily: DS.font.semiBold,
  },
  inactiveTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
});
