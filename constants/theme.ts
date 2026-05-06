import { Platform } from 'react-native';

const tintColorLight = '#10B981';
const tintColorDark = '#06B6D4';

export const Colors = {
  light: {
    text: '#0F1117',
    background: '#F0FFFE',
    tint: tintColorLight,
    icon: '#6B7280',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#0F1117',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const DS = {
  colors: {
    primary: '#10B981',
    secondary: '#06B6D4',
    background: '#F0FFFE',
    backgroundTop: '#E8FFF6',
    surface: '#FFFFFF',
    beige: '#F5ECD7',
    beigeBorder: '#E8D9BC',
    text: '#0F1117',
    textMuted: '#6B7280',
    border: '#E5E7EB',
    error: '#EF4444',
  },
  gradient: {
    primary: ['#10B981', '#06B6D4'] as const,
    background: ['#E8FFF6', '#F0FFFE', '#FFFFFF'] as const,
    login: ['#10B981', '#059669', '#06B6D4'] as const,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 100,
  },
  border: {
    card: {
      borderWidth: 1.5,
      borderColor: '#E5E7EB',
    },
    beige: {
      borderWidth: 1,
      borderColor: '#E8D9BC',
    },
  },
  font: {
    regular: 'Poppins_400Regular',
    semiBold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
