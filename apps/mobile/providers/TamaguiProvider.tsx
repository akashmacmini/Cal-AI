import { TamaguiProvider as BaseTamaguiProvider } from '@tamagui/core';
import { tamaguiConfig } from '../tamagui.config';

export function TamaguiAppProvider({ children }: { children: React.ReactNode }) {
  return (
    <BaseTamaguiProvider config={tamaguiConfig} defaultTheme="light">
      {children}
    </BaseTamaguiProvider>
  );
}
