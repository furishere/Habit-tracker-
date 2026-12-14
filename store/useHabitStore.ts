import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getCategoryMeta } from '../constants/categories';
import {
  loginUser,
  registerUser,
  syncHabitsWithServer,
} from '../services/api';
import {
  AppPreferences,
  Habit,
  HabitCategory,
  HabitFrequency,
  ReminderTime,
  ThemeMode,
  UserProfile,
} from '../types/habit';
import { addDays, toDateKey } from '../utils/dates';
import {
  cancelAllReminders,
  cancelHabitReminder,
  scheduleHabitReminder,
} from '../utils/notifications';

export interface CreateHabitInput {
  title: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetPerDay: number;
  color: string;
  reminderTime?: ReminderTime | null;
}

interface HabitStoreState {
  habits: Habit[];
  user: UserProfile;
  preferences: AppPreferences;
  hasHydrated: boolean;
  isSyncing: boolean;
  authLoading: boolean;
  authError: string | null;
  syncError: string | null;

  setHasHydrated: (value: boolean) => void;
  addHabit: (input: CreateHabitInput) => Promise<Habit>;
  updateHabit: (id: string, input: Partial<CreateHabitInput>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitForDate: (id: string, dateKey?: string) => void;
  incrementHabitForDate: (id: string, dateKey?: string) => void;
  decrementHabitForDate: (id: string, dateKey?: string) => void;

  setThemeMode: (mode: ThemeMode) => void;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'bio' | 'avatarUri'>>) => void;

  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearAuthError: () => void;
  syncData: () => Promise<void>;
  resetAllData: () => Promise<void>;
}

function createInitialHabits(): Habit[] {
  const now = new Date();
  const today = toDateKey(now);
  const yesterday = toDateKey(addDays(now, -1));
  const twoDaysAgo = toDateKey(addDays(now, -2));

  return [
    {
      id: 'habit-reading',
      title: 'Reading',
      description: 'Read for 30 minutes before bed',
      category: 'learning',
      frequency: 'daily',
      targetPerDay: 1,
      color: '#3B82F6',
      icon: 'book',
      reminderTime: null,
      notificationId: null,
      completedDates: {
        [twoDaysAgo]: 1,
        [yesterday]: 1,
      },
      createdAt: addDays(now, -5).toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'habit-exercise',
      title: 'Exercise',
      description: '45 minutes of strength or cardio training',
      category: 'fitness',
      frequency: 'daily',
      targetPerDay: 1,
      color: '#F97316',
      icon: 'barbell',
      reminderTime: null,
      notificationId: null,
      completedDates: {
        [yesterday]: 1,
      },
      createdAt: addDays(now, -3).toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'habit-hydration',
      title: 'Drink Water',
      description: 'Stay hydrated with 8 glasses of water',
      category: 'health',
      frequency: 'daily',
      targetPerDay: 8,
      color: '#10B981',
      icon: 'heart',
      reminderTime: null,
      notificationId: null,
      completedDates: {
        [today]: 3,
        [yesterday]: 8,
      },
      createdAt: addDays(now, -4).toISOString(),
      updatedAt: now.toISOString(),
    },
  ];
}

const DEFAULT_USER: UserProfile = {
  id: 'local-user',
  name: 'Alex Morgan',
  email: 'alex@habitly.app',
  bio: 'Building better habits, one day at a time.',
  avatarUri: null,
  joinedAt: new Date().toISOString(),
  isAuthenticated: false,
  token: null,
  refreshToken: null,
  lastSyncedAt: null,
};

const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'dark',
  hapticsEnabled: true,
  notificationsEnabled: true,
  dailyReminderTime: { hour: 9, minute: 0 },
};

export const useHabitStore = create<HabitStoreState>()(
  persist(
    (set, get) => ({
      habits: createInitialHabits(),
      user: DEFAULT_USER,
      preferences: DEFAULT_PREFERENCES,
      hasHydrated: false,
      isSyncing: false,
      authLoading: false,
      authError: null,
      syncError: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      addHabit: async (input) => {
        const now = new Date().toISOString();
        const meta = getCategoryMeta(input.category);
        let notificationId: string | null = null;

        if (input.reminderTime && get().preferences.notificationsEnabled) {
          notificationId = await scheduleHabitReminder(
            input.title,
            input.reminderTime.hour,
            input.reminderTime.minute
          );
        }

        const newHabit: Habit = {
          id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: input.title,
          description: input.description,
          category: input.category,
          frequency: input.frequency,
          targetPerDay: input.targetPerDay,
          color: input.color || meta.color,
          icon: meta.icon,
          reminderTime: input.reminderTime ?? null,
          notificationId,
          completedDates: {},
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({ habits: [newHabit, ...state.habits] }));
        return newHabit;
      },

      updateHabit: async (id, input) => {
        const existing = get().habits.find((h) => h.id === id);
        if (!existing) return;

        let notificationId = existing.notificationId ?? null;
        if (input.reminderTime !== undefined) {
          await cancelHabitReminder(existing.notificationId);
          notificationId = null;
          if (input.reminderTime && get().preferences.notificationsEnabled) {
            notificationId = await scheduleHabitReminder(
              input.title ?? existing.title,
              input.reminderTime.hour,
              input.reminderTime.minute
            );
          }
        }

        const nextCategory = input.category ?? existing.category;
        const meta = getCategoryMeta(nextCategory);

        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id
              ? {
                  ...h,
                  ...input,
                  icon: input.category ? meta.icon : h.icon,
                  notificationId,
                  updatedAt: new Date().toISOString(),
                }
              : h
          ),
        }));
      },

      deleteHabit: async (id) => {
        const existing = get().habits.find((h) => h.id === id);
        if (existing?.notificationId) {
          await cancelHabitReminder(existing.notificationId);
        }
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
        }));
      },

      toggleHabitForDate: (id, dateKey = toDateKey()) => {
        set((state) => ({
          habits: state.habits.map((h) => {
            if (h.id !== id) return h;
            const current = h.completedDates[dateKey] ?? 0;
            const isComplete = current >= h.targetPerDay;
            const nextCompleted = { ...h.completedDates };
            if (isComplete) {
              delete nextCompleted[dateKey];
            } else {
              nextCompleted[dateKey] = h.targetPerDay;
            }
            return {
              ...h,
              completedDates: nextCompleted,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      incrementHabitForDate: (id, dateKey = toDateKey()) => {
        set((state) => ({
          habits: state.habits.map((h) => {
            if (h.id !== id) return h;
            const current = h.completedDates[dateKey] ?? 0;
            const next = Math.min(h.targetPerDay, current + 1);
            return {
              ...h,
              completedDates: {
                ...h.completedDates,
                [dateKey]: next,
              },
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      decrementHabitForDate: (id, dateKey = toDateKey()) => {
        set((state) => ({
          habits: state.habits.map((h) => {
            if (h.id !== id) return h;
            const current = h.completedDates[dateKey] ?? 0;
            const next = Math.max(0, current - 1);
            const nextCompleted = { ...h.completedDates };
            if (next === 0) {
              delete nextCompleted[dateKey];
            } else {
              nextCompleted[dateKey] = next;
            }
            return {
              ...h,
              completedDates: nextCompleted,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      setThemeMode: (mode) => {
        set((state) => ({
          preferences: { ...state.preferences, themeMode: mode },
        }));
      },

      updatePreferences: (patch) => {
        set((state) => ({
          preferences: { ...state.preferences, ...patch },
        }));
      },

      updateProfile: (patch) => {
        set((state) => ({
          user: { ...state.user, ...patch },
        }));
      },

      login: async (email, password) => {
        set({ authLoading: true, authError: null });
        try {
          const res = await loginUser(email, password);
          set((state) => ({
            authLoading: false,
            user: {
              ...state.user,
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              token: res.token,
              refreshToken: res.refreshToken,
              isAuthenticated: true,
              lastSyncedAt: new Date().toISOString(),
            },
          }));
          return true;
        } catch (err) {
          set({
            authLoading: false,
            authError: err instanceof Error ? err.message : 'Login failed',
          });
          return false;
        }
      },

      register: async (name, email, password) => {
        set({ authLoading: true, authError: null });
        try {
          const res = await registerUser(name, email, password);
          set((state) => ({
            authLoading: false,
            user: {
              ...state.user,
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              token: res.token,
              refreshToken: res.refreshToken,
              isAuthenticated: true,
              lastSyncedAt: new Date().toISOString(),
            },
          }));
          return true;
        } catch (err) {
          set({
            authLoading: false,
            authError: err instanceof Error ? err.message : 'Registration failed',
          });
          return false;
        }
      },

      logout: () => {
        set((state) => ({
          user: {
            ...state.user,
            isAuthenticated: false,
            token: null,
            refreshToken: null,
          },
        }));
      },

      clearAuthError: () => set({ authError: null }),

      syncData: async () => {
        set({ isSyncing: true, syncError: null });
        try {
          const { habits, user } = get();
          const res = await syncHabitsWithServer(habits, user.token);
          set((state) => ({
            isSyncing: false,
            habits: res.habits,
            user: {
              ...state.user,
              lastSyncedAt: res.syncedAt,
            },
          }));
        } catch (err) {
          set({
            isSyncing: false,
            syncError: err instanceof Error ? err.message : 'Sync failed',
          });
        }
      },

      resetAllData: async () => {
        await cancelAllReminders();
        set({
          habits: createInitialHabits(),
          user: DEFAULT_USER,
          preferences: DEFAULT_PREFERENCES,
        });
      },
    }),
    {
      name: 'habitly-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        habits: state.habits,
        user: state.user,
        preferences: state.preferences,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
