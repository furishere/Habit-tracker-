# Habitly

An offline-first habit tracking mobile application built with React Native, Expo SDK 58, and Expo Router.

## Features

- **Today View**: Track daily habits, search by title or description, filter by category, pull to refresh/sync, and swipe left on a habit card to delete it.
- **Habit Details & History**: View current streak, best streak, total completions, a 28-day completion heatmap calendar, and daily progress controls.
- **Create & Edit Habits**: Validated form using Zod for habit title, description, category, frequency (`daily`, `weekdays`, `weekends`, `weekly`), daily target count, accent color, and optional daily reminder time.
- **Statistics**: Weekly completion bar chart, 7-day and 30-day completion averages, 28-day consistency heatmap, and per-habit streak breakdown.
- **Profile & Cloud Sync**: Upload a profile picture with `expo-image-picker`, edit profile details, view milestone badges, and sign in/register for account sync (supports `EXPO_PUBLIC_API_URL` with an offline-first fallback).
- **Settings**: Switch between `System`, `Light`, and `Dark` themes, toggle daily local notifications (`expo-notifications`), toggle haptic feedback (`expo-haptics`), and reset local data.

## Tech Stack

- **Framework**: Expo SDK 58, React Native 0.88, React 19, TypeScript
- **Navigation**: Expo Router (Bottom Tabs, Stack, Dynamic Routes, Modals)
- **State & Persistence**: Zustand + `@react-native-async-storage/async-storage`
- **Validation**: Zod
- **Animations & Gestures**: `react-native-reanimated`, `react-native-gesture-handler`
- **Native Modules**: `expo-notifications`, `expo-image-picker`, `expo-haptics`, `@expo/vector-icons`
- **Testing & Quality**: Jest, ESLint (`eslint-config-expo`), TypeScript (`tsc`)

## Project Structure

```text
app/
  _layout.tsx            # Root stack layout, ThemeProvider, ErrorBoundary
  auth.tsx               # Login & registration modal
  create-habit.tsx       # Create / edit habit modal form
  habit/[id].tsx         # Dynamic habit details & calendar screen
  (tabs)/
    _layout.tsx          # Bottom tab navigator
    index.tsx            # Today screen (search, filter, habit list)
    stats.tsx            # Weekly & monthly statistics
    profile.tsx          # Profile, avatar picker, account sync, badges
    settings.tsx         # Theme, notifications, haptics, data reset
components/              # HabitCard, ProgressBanner, WeeklyChart, HabitCalendar, ErrorBoundary
constants/               # Theme palettes and habit categories/colors
context/                 # ThemeContext
hooks/                   # useHabitStats
schemas/                 # Zod validation schemas
services/                # REST API & offline-first sync client
store/                   # Zustand store with AsyncStorage persistence
types/                   # TypeScript interfaces
utils/                   # Date/streak helpers, haptics, notifications
__tests__/               # Jest unit tests
```

## Getting Started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Optional backend integration:
   Set `EXPO_PUBLIC_API_URL` in your environment to connect authentication (`/auth/login`, `/auth/register`) and habit sync (`/habits/sync`, `/habits/stats`) to your own backend server. When unset, the app runs with an offline-first local session.

## Scripts

```bash
npx tsc --noEmit   # TypeScript typecheck
npx expo lint      # ESLint check
npx jest           # Run unit tests
```
