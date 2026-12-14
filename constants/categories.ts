import { HabitCategory, HabitFrequency } from '../types/habit';

export interface CategoryMeta {
  id: HabitCategory;
  label: string;
  icon: string;
  color: string;
}

export const HABIT_CATEGORIES: CategoryMeta[] = [
  { id: 'health', label: 'Health', icon: 'heart', color: '#FF5C77' },
  { id: 'fitness', label: 'Fitness', icon: 'barbell', color: '#FF8A3D' },
  { id: 'mindfulness', label: 'Mindfulness', icon: 'leaf', color: '#2EC4B6' },
  { id: 'learning', label: 'Learning', icon: 'book', color: '#38BDF8' },
  { id: 'productivity', label: 'Productivity', icon: 'flash', color: '#A78BFA' },
  { id: 'finance', label: 'Finance', icon: 'wallet', color: '#FFB703' },
  { id: 'social', label: 'Social', icon: 'people', color: '#F472B6' },
  { id: 'other', label: 'Other', icon: 'sparkles', color: '#60A5FA' },
];

export const HABIT_FREQUENCIES: { id: HabitFrequency; label: string; short: string }[] = [
  { id: 'daily', label: 'Every Day', short: 'Daily' },
  { id: 'weekdays', label: 'Weekdays (Mon-Fri)', short: 'Weekdays' },
  { id: 'weekends', label: 'Weekends (Sat-Sun)', short: 'Weekends' },
  { id: 'weekly', label: 'Once a Week', short: 'Weekly' },
];

export const HABIT_COLORS = [
  '#3B82F6',
  '#2563EB',
  '#0EA5E9',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];

export function getCategoryMeta(category: HabitCategory): CategoryMeta {
  return HABIT_CATEGORIES.find((c) => c.id === category) ?? HABIT_CATEGORIES[HABIT_CATEGORIES.length - 1];
}
