import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Habit } from '../types/habit';
import { getLastNDays, isHabitCompletedOnDate } from '../utils/dates';

interface HabitCalendarProps {
  habit?: Habit;
  habits?: Habit[];
  days?: number;
  title?: string;
}

export function HabitCalendar({
  habit,
  habits,
  days = 28,
  title = '28-Day Consistency',
}: HabitCalendarProps) {
  const { theme } = useTheme();
  const dateList = getLastNDays(days);

  const getCellIntensity = (dateKey: string): number => {
    if (habit) {
      if (isHabitCompletedOnDate(habit, dateKey)) return 1;
      const count = habit.completedDates[dateKey] ?? 0;
      return count > 0 ? 0.45 : 0;
    }
    if (habits && habits.length > 0) {
      const completed = habits.filter((h) => isHabitCompletedOnDate(h, dateKey)).length;
      return completed / habits.length;
    }
    return 0;
  };

  const accentColor = habit?.color ?? theme.primary;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Last {days} days
        </Text>
      </View>

      <View style={styles.grid}>
        {dateList.map(({ dateKey, date }) => {
          const intensity = getCellIntensity(dateKey);
          const bgColor =
            intensity === 0
              ? theme.surfaceElevated
              : intensity >= 0.99
                ? accentColor
                : intensity >= 0.5
                  ? `${accentColor}99`
                  : `${accentColor}4D`;

          return (
            <View
              key={dateKey}
              style={[styles.cell, { backgroundColor: bgColor }]}
            >
              <Text
                style={[
                  styles.cellText,
                  { color: intensity > 0.4 ? '#FFFFFF' : theme.textMuted },
                ]}
              >
                {date.getDate()}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cell: {
    width: '12.4%',
    aspectRatio: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
