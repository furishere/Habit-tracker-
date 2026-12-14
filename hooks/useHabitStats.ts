import { useMemo } from 'react';
import { DailyProgress, DayStat, Habit } from '../types/habit';
import {
  calculateBestStreak,
  calculateStreak,
  getLastNDays,
  isHabitCompletedOnDate,
  isHabitScheduledForDate,
  toDateKey,
} from '../utils/dates';

export function useHabitStats(habits: Habit[], referenceDate: Date = new Date()) {
  const todayKey = toDateKey(referenceDate);

  const dailyProgress = useMemo<DailyProgress>(() => {
    const scheduled = habits.filter((h) =>
      isHabitScheduledForDate(h.frequency, referenceDate)
    );
    const completedCount = scheduled.filter((h) =>
      isHabitCompletedOnDate(h, todayKey)
    ).length;
    const totalCount = scheduled.length;
    const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    return {
      date: todayKey,
      completedCount,
      totalCount,
      percentage,
    };
  }, [habits, todayKey, referenceDate]);

  const weeklyStats = useMemo<DayStat[]>(() => {
    const days = getLastNDays(7, referenceDate);
    return days.map(({ dateKey, label, date }) => {
      const scheduled = habits.filter((h) => isHabitScheduledForDate(h.frequency, date));
      const completed = scheduled.filter((h) => isHabitCompletedOnDate(h, dateKey)).length;
      const total = scheduled.length;
      return {
        date: dateKey,
        label,
        completed,
        total,
        rate: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    });
  }, [habits, referenceDate]);

  const monthlyStats = useMemo<DayStat[]>(() => {
    const days = getLastNDays(30, referenceDate);
    return days.map(({ dateKey, label, date }) => {
      const scheduled = habits.filter((h) => isHabitScheduledForDate(h.frequency, date));
      const completed = scheduled.filter((h) => isHabitCompletedOnDate(h, dateKey)).length;
      const total = scheduled.length;
      return {
        date: dateKey,
        label,
        completed,
        total,
        rate: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    });
  }, [habits, referenceDate]);

  const summary = useMemo(() => {
    let totalCompletions = 0;
    let bestStreak = 0;
    let activeStreaks = 0;

    for (const h of habits) {
      totalCompletions += Object.values(h.completedDates).reduce((sum, n) => sum + n, 0);
      const best = calculateBestStreak(h);
      if (best > bestStreak) bestStreak = best;
      if (calculateStreak(h, referenceDate) > 0) activeStreaks += 1;
    }

    const weeklyAverage =
      weeklyStats.length === 0
        ? 0
        : Math.round(weeklyStats.reduce((s, d) => s + d.rate, 0) / weeklyStats.length);

    const monthlyAverage =
      monthlyStats.length === 0
        ? 0
        : Math.round(monthlyStats.reduce((s, d) => s + d.rate, 0) / monthlyStats.length);

    return {
      totalHabits: habits.length,
      totalCompletions,
      bestStreak,
      activeStreaks,
      weeklyAverage,
      monthlyAverage,
    };
  }, [habits, weeklyStats, monthlyStats, referenceDate]);

  return {
    todayKey,
    dailyProgress,
    weeklyStats,
    monthlyStats,
    summary,
  };
}
