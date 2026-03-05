import { createTamagui, createTokens } from '@tamagui/core';
import { config as defaultConfig } from '@tamagui/config/v3';

const tokens = createTokens({
  ...defaultConfig.tokens,
  color: {
    ...defaultConfig.tokens.color,
    primary: '#000000',
    secondary: '#666666',
    accent: '#FF6B35',
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceHover: '#EBEBEB',
    textPrimary: '#000000',
    textSecondary: '#666666',
    textMuted: '#999999',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    strkGold: '#F7931A',
  },
});

export const tamaguiConfig = createTamagui({
  ...defaultConfig,
  tokens,
  themes: {
    light: {
      background: '#FFFFFF',
      backgroundHover: '#F5F5F5',
      backgroundPress: '#EBEBEB',
      color: '#000000',
      colorHover: '#333333',
      colorPress: '#666666',
      borderColor: '#E5E5E5',
      borderColorHover: '#CCCCCC',
    },
  },
});

export default tamaguiConfig;

export type AppConfig = typeof tamaguiConfig;

declare module '@tamagui/core' {
  interface TamaguiCustomConfig extends AppConfig {}
}
