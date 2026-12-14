import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { HabitCalendar } from '../../components/HabitCalendar';
import { getCategoryMeta, HABIT_FREQUENCIES } from '../../constants/categories';
import { useTheme } from '../../context/ThemeContext';
import { useHabitStore } from '../../store/useHabitStore';
import {
  calculateBestStreak,
  calculateStreak,
  formatTime,
  toDateKey,
} from '../../utils/dates';
import { triggerImpactHaptic, triggerSuccessHaptic } from '../../utils/haptics';

export default function HabitDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const habit = useHabitStore((s) => s.habits.find((h) => h.id === id));
  const hapticsEnabled = useHabitStore((s) => s.preferences.hapticsEnabled);
  const toggleHabitForDate = useHabitStore((s) => s.toggleHabitForDate);
  const incrementHabitForDate = useHabitStore((s) => s.incrementHabitForDate);
  const decrementHabitForDate = useHabitStore((s) => s.decrementHabitForDate);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);

  if (!habit) {
    return (
      <View style={[styles.missingContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.missingText, { color: theme.textSecondary }]}>
          Habit not found.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const todayKey = toDateKey();
  const count = habit.completedDates[todayKey] ?? 0;
  const completed = count >= habit.targetPerDay;
  const currentStreak = calculateStreak(habit);
  const bestStreak = calculateBestStreak(habit);
  const totalCompletions = Object.values(habit.completedDates).reduce(
    (sum, v) => sum + v,
    0
  );
  const category = getCategoryMeta(habit.category);
  const frequency = HABIT_FREQUENCIES.find((f) => f.id === habit.frequency);

  const handleDelete = () => {
    Alert.alert('Delete Habit', `Are you sure you want to delete "${habit.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteHabit(habit.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: habit.title,
          headerRight: () => (
            <Pressable
              onPress={() =>
                router.push({ pathname: '/create-habit', params: { id: habit.id } })
              }
              hitSlop={8}
            >
              <Text style={[styles.headerEdit, { color: theme.primary }]}>Edit</Text>
            </Pressable>
          ),
        }}
      />

      <View
        style={[
          styles.heroCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: `${habit.color}20` }]}>
          <Ionicons
            name={category.icon as keyof typeof Ionicons.glyphMap}
            size={28}
            color={habit.color}
          />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>{habit.title}</Text>
        {habit.description ? (
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {habit.description}
          </Text>
        ) : null}

        <View style={styles.metaTags}>
          <View style={[styles.tag, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.tagText, { color: habit.color }]}>{category.label}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.tagText, { color: theme.textSecondary }]}>
              {frequency?.short ?? habit.frequency}
            </Text>
          </View>
          {habit.reminderTime ? (
            <View style={[styles.tag, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="alarm-outline" size={13} color={theme.textSecondary} />
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                {formatTime(habit.reminderTime.hour, habit.reminderTime.minute)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View
        style={[
          styles.actionCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today&apos;s Progress</Text>
        <View style={styles.progressRow}>
          {habit.targetPerDay > 1 ? (
            <>
              <Pressable
                onPress={() => {
                  decrementHabitForDate(habit.id, todayKey);
                  void triggerImpactHaptic(hapticsEnabled);
                }}
                style={[styles.stepBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Ionicons name="remove" size={20} color={theme.text} />
              </Pressable>
              <Text style={[styles.countText, { color: theme.text }]}>
                {count} / {habit.targetPerDay}
              </Text>
              <Pressable
                onPress={() => {
                  incrementHabitForDate(habit.id, todayKey);
                  if (count + 1 >= habit.targetPerDay) {
                    void triggerSuccessHaptic(hapticsEnabled);
                  } else {
                    void triggerImpactHaptic(hapticsEnabled);
                  }
                }}
                style={[styles.stepBtn, { backgroundColor: habit.color }]}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={() => {
                toggleHabitForDate(habit.id, todayKey);
                if (!completed) {
                  void triggerSuccessHaptic(hapticsEnabled);
                } else {
                  void triggerImpactHaptic(hapticsEnabled);
                }
              }}
              style={[
                styles.completeBtn,
                { backgroundColor: completed ? theme.success : habit.color },
              ]}
            >
              <Ionicons
                name={completed ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.completeBtnText}>
                {completed ? 'Completed Today' : 'Mark as Completed'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statValue, { color: '#F97316' }]}>{currentStreak}d</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Current Streak</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statValue, { color: theme.primary }]}>{bestStreak}d</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Best Streak</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statValue, { color: theme.success }]}>{totalCompletions}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Logs</Text>
        </View>
      </View>

      <HabitCalendar habit={habit} days={28} title="Completion Calendar" />

      <Pressable
        onPress={handleDelete}
        style={[styles.deleteBtn, { backgroundColor: theme.dangerSoft }]}
      >
        <Ionicons name="trash-outline" size={18} color={theme.danger} />
        <Text style={[styles.deleteBtnText, { color: theme.danger }]}>Delete Habit</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  missingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  missingText: {
    fontSize: 16,
    marginBottom: 14,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  headerEdit: {
    fontSize: 16,
    fontWeight: '700',
  },
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
  },
  metaTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    justifyContent: 'center',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 20,
    fontWeight: '800',
    minWidth: 70,
    textAlign: 'center',
  },
  completeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
