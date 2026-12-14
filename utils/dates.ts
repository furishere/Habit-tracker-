import { Habit, HabitFrequency } from '../types/habit';

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, delta: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + delta);
  return copy;
}

export function isHabitScheduledForDate(frequency: HabitFrequency, date: Date): boolean {
  const day = date.getDay(); // 0 = Sun, 6 = Sat
  switch (frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return day >= 1 && day <= 5;
    case 'weekends':
      return day === 0 || day === 6;
    case 'weekly':
      return true;
  }
}

export function isHabitCompletedOnDate(habit: Habit, dateKey: string): boolean {
  const count = habit.completedDates[dateKey] ?? 0;
  return count >= habit.targetPerDay;
}

export function calculateStreak(habit: Habit, referenceDate: Date = new Date()): number {
  let streak = 0;
  let cursor = new Date(referenceDate);
  const todayKey = toDateKey(cursor);

  // If today is not yet completed, start checking from yesterday so active streaks don't reset mid-day
  if (!isHabitCompletedOnDate(habit, todayKey)) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 365; i++) {
    const key = toDateKey(cursor);
    if (isHabitScheduledForDate(habit.frequency, cursor)) {
      if (isHabitCompletedOnDate(habit, key)) {
        streak += 1;
      } else {
        break;
      }
    }
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function calculateBestStreak(habit: Habit): number {
  const keys = Object.keys(habit.completedDates).sort();
  if (keys.length === 0) return 0;

  let best = 0;
  let current = 0;
  const start = parseDateKey(keys[0]);
  const end = new Date();

  let cursor = new Date(start);
  while (cursor <= end) {
    const key = toDateKey(cursor);
    if (isHabitScheduledForDate(habit.frequency, cursor)) {
      if (isHabitCompletedOnDate(habit, key)) {
        current += 1;
        if (current > best) best = current;
      } else {
        current = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }

  return best;
}

export function getLastNDays(n: number, referenceDate: Date = new Date()): { dateKey: string; label: string; date: Date }[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result: { dateKey: string; label: string; date: Date }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(referenceDate, -i);
    result.push({
      dateKey: toDateKey(d),
      label: dayNames[d.getDay()],
      date: d,
    });
  }
  return result;
}

export function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const displayMinute = String(minute).padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
