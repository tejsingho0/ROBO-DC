
import {
  DarkTheme,
  Stack,
  ThemeProvider,
} from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

export default function RootLayout() {
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE
        );
      } catch (error) {
        console.log('Orientation lock error:', error);
      }
    };

    lockOrientation();

    return () => {
      // Keep landscape orientation when navigating.
    };
  }, []);

  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar
        style="light"
        backgroundColor="#101820"
      />

      <Stack
        screenOptions={{
          headerShown: false,
          orientation: 'landscape',
          contentStyle: {
            backgroundColor: '#101820',
          },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="bluetooth" />
        <Stack.Screen name="wifi" />
        <Stack.Screen name="device-details" />
      </Stack>
    </ThemeProvider>
  );
}
