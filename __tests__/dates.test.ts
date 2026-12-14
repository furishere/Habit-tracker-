/// <reference types="jest" />
import { Habit } from '../types/habit';
import {
  addDays,
  calculateBestStreak,
  calculateStreak,
  formatTime,
  isHabitCompletedOnDate,
  isHabitScheduledForDate,
  toDateKey,
} from '../utils/dates';

function makeHabit(completedDates: Record<string, number>, targetPerDay = 1): Habit {
  return {
    id: 'test-1',
    title: 'Test Habit',
    description: 'Testing',
    category: 'health',
    frequency: 'daily',
    targetPerDay,
    color: '#6366F1',
    icon: 'heart',
    completedDates,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe('dates utilities', () => {
  it('formats date keys as YYYY-MM-DD', () => {
    const d = new Date(2026, 11, 14);
    expect(toDateKey(d)).toBe('2026-12-14');
  });

  it('checks habit completion against targetPerDay', () => {
    const habit = makeHabit({ '2026-12-14': 3 }, 5);
    expect(isHabitCompletedOnDate(habit, '2026-12-14')).toBe(false);
    const completed = makeHabit({ '2026-12-14': 5 }, 5);
    expect(isHabitCompletedOnDate(completed, '2026-12-14')).toBe(true);
  });

  it('calculates current and best streaks accurately', () => {
    const ref = new Date(2026, 11, 14);
    const today = toDateKey(ref);
    const y1 = toDateKey(addDays(ref, -1));
    const y2 = toDateKey(addDays(ref, -2));

    const habit = makeHabit({ [today]: 1, [y1]: 1, [y2]: 1 });
    expect(calculateStreak(habit, ref)).toBe(3);
    expect(calculateBestStreak(habit)).toBeGreaterThanOrEqual(3);
  });

  it('respects weekday and weekend scheduling', () => {
    const sunday = new Date(2026, 11, 13);
    const monday = new Date(2026, 11, 14);
    expect(isHabitScheduledForDate('weekdays', sunday)).toBe(false);
    expect(isHabitScheduledForDate('weekdays', monday)).toBe(true);
    expect(isHabitScheduledForDate('weekends', sunday)).toBe(true);
    expect(isHabitScheduledForDate('weekends', monday)).toBe(false);
  });

  it('formats 24h time into 12h AM/PM', () => {
    expect(formatTime(0, 5)).toBe('12:05 AM');
    expect(formatTime(14, 30)).toBe('2:30 PM');
  });
});
