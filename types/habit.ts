export type HabitCategory =
  | 'health'
  | 'fitness'
  | 'mindfulness'
  | 'learning'
  | 'productivity'
  | 'finance'
  | 'social'
  | 'other';

export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'weekly';

export interface ReminderTime {
  hour: number;
  minute: number;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetPerDay: number;
  color: string;
  icon: string;
  reminderTime?: ReminderTime | null;
  notificationId?: string | null;
  /** Maps YYYY-MM-DD to completion count for that day */
  completedDates: Record<string, number>;
  createdAt: string;
  updatedAt: string;
  archived?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatarUri: string | null;
  joinedAt: string;
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;
  lastSyncedAt: string | null;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppPreferences {
  themeMode: ThemeMode;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  dailyReminderTime: ReminderTime;
}

export interface DailyProgress {
  date: string;
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface DayStat {
  date: string;
  label: string;
  completed: number;
  total: number;
  rate: number;
}
