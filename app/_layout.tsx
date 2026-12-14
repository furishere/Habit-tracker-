import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { useHabitStore } from '../store/useHabitStore';

function RootNavigator() {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar style={theme.statusBarStyle} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="habit/[id]"
          options={{
            title: 'Habit Details',
          }}
        />
        <Stack.Screen
          name="create-habit"
          options={{
            presentation: 'modal',
            title: 'New Habit',
          }}
        />
        <Stack.Screen
          name="auth"
          options={{
            presentation: 'modal',
            title: 'Account & Sync',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const themeMode = useHabitStore((s) => s.preferences.themeMode);
  const setThemeMode = useHabitStore((s) => s.setThemeMode);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <ThemeProvider themeMode={themeMode} setThemeMode={setThemeMode}>
            <RootNavigator />
          </ThemeProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
