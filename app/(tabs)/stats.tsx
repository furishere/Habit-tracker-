import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HabitCalendar } from '../../components/HabitCalendar';
import { WeeklyChart } from '../../components/WeeklyChart';
import { getCategoryMeta } from '../../constants/categories';
import { useTheme } from '../../context/ThemeContext';
import { useHabitStats } from '../../hooks/useHabitStats';
import { useHabitStore } from '../../store/useHabitStore';
import { calculateStreak } from '../../utils/dates';

export default function StatsScreen() {
  const { theme } = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const isSyncing = useHabitStore((s) => s.isSyncing);
  const syncData = useHabitStore((s) => s.syncData);

  const { weeklyStats, summary } = useHabitStats(habits);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => void syncData()}
            tintColor={theme.primary}
          />
        }
      >
        <Text style={[styles.title, { color: theme.text }]}>Statistics</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Weekly & monthly consistency overview
        </Text>

        <View style={styles.kpiGrid}>
          <View style={[styles.kpiCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="flame" size={20} color="#F97316" />
            <Text style={[styles.kpiValue, { color: theme.text }]}>{summary.bestStreak}d</Text>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Best Streak</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="checkmark-done" size={20} color={theme.success} />
            <Text style={[styles.kpiValue, { color: theme.text }]}>{summary.totalCompletions}</Text>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Completions</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="calendar" size={20} color={theme.primary} />
            <Text style={[styles.kpiValue, { color: theme.text }]}>{summary.weeklyAverage}%</Text>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>7-Day Avg</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="trending-up" size={20} color="#14B8A6" />
            <Text style={[styles.kpiValue, { color: theme.text }]}>{summary.monthlyAverage}%</Text>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>30-Day Avg</Text>
          </View>
        </View>

        <WeeklyChart data={weeklyStats} title="Weekly Completion Rate" />

        <HabitCalendar habits={habits} days={28} title="Monthly Habit Heatmap" />

        <View style={[styles.breakdownCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Habit Streaks</Text>
          {habits.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No habits tracked yet.
            </Text>
          ) : (
            habits.map((h) => {
              const meta = getCategoryMeta(h.category);
              const streak = calculateStreak(h);
              return (
                <View key={h.id} style={[styles.habitRow, { borderBottomColor: theme.border }]}>
                  <View style={styles.habitLeft}>
                    <View style={[styles.dot, { backgroundColor: h.color }]} />
                    <View>
                      <Text style={[styles.habitName, { color: theme.text }]}>{h.title}</Text>
                      <Text style={[styles.habitCat, { color: theme.textMuted }]}>{meta.label}</Text>
                    </View>
                  </View>
                  <Text style={[styles.streakText, { color: streak > 0 ? '#F97316' : theme.textMuted }]}>
                    {streak} day{streak === 1 ? '' : 's'}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 16,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  kpiCard: {
    width: '48.4%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  breakdownCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  habitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  habitName: {
    fontSize: 14,
    fontWeight: '600',
  },
  habitCat: {
    fontSize: 12,
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
