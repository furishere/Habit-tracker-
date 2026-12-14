import { HabitCategory, HabitFrequency } from '../types/habit';

export interface CategoryMeta {
  id: HabitCategory;
  label: string;
  icon: string;
  color: string;
}

export const HABIT_CATEGORIES: CategoryMeta[] = [
  { id: 'health', label: 'Health', icon: 'heart', color: '#EF4444' },
  { id: 'fitness', label: 'Fitness', icon: 'barbell', color: '#F97316' },
  { id: 'mindfulness', label: 'Mindfulness', icon: 'leaf', color: '#10B981' },
  { id: 'learning', label: 'Learning', icon: 'book', color: '#3B82F6' },
  { id: 'productivity', label: 'Productivity', icon: 'flash', color: '#8B5CF6' },
  { id: 'finance', label: 'Finance', icon: 'wallet', color: '#14B8A6' },
  { id: 'social', label: 'Social', icon: 'people', color: '#EC4899' },
  { id: 'other', label: 'Other', icon: 'sparkles', color: '#6366F1' },
];

export const HABIT_FREQUENCIES: { id: HabitFrequency; label: string; short: string }[] = [
  { id: 'daily', label: 'Every Day', short: 'Daily' },
  { id: 'weekdays', label: 'Weekdays (Mon-Fri)', short: 'Weekdays' },
  { id: 'weekends', label: 'Weekends (Sat-Sun)', short: 'Weekends' },
  { id: 'weekly', label: 'Once a Week', short: 'Weekly' },
];

export const HABIT_COLORS = [
  '#6366F1',
  '#3B82F6',
  '#10B981',
  '#F97316',
  '#EF4444',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
];

export function getCategoryMeta(category: HabitCategory): CategoryMeta {
  return HABIT_CATEGORIES.find((c) => c.id === category) ?? HABIT_CATEGORIES[HABIT_CATEGORIES.length - 1];
}
