import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HabitCard from '../../components/HabitCard';
import { ProgressBanner } from '../../components/ProgressBanner';
import { HABIT_CATEGORIES } from '../../constants/categories';
import { useTheme } from '../../context/ThemeContext';
import { useHabitStats } from '../../hooks/useHabitStats';
import { useHabitStore } from '../../store/useHabitStore';
import { Habit, HabitCategory } from '../../types/habit';
import { formatReadableDate } from '../../utils/dates';
import {
  triggerImpactHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '../../utils/haptics';

export default function HomeScreen() {
  const { theme } = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const hapticsEnabled = useHabitStore((s) => s.preferences.hapticsEnabled);
  const isSyncing = useHabitStore((s) => s.isSyncing);
  const toggleHabitForDate = useHabitStore((s) => s.toggleHabitForDate);
  const incrementHabitForDate = useHabitStore((s) => s.incrementHabitForDate);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const syncData = useHabitStore((s) => s.syncData);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | 'all'>('all');

  const { todayKey, dailyProgress } = useHabitStats(habits);

  const filteredHabits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return habits.filter((h) => {
      const matchesCategory =
        selectedCategory === 'all' || h.category === selectedCategory;
      const matchesQuery =
        !query ||
        h.title.toLowerCase().includes(query) ||
        h.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [habits, searchQuery, selectedCategory]);

  const handleToggle = useCallback(
    (id: string) => {
      const target = habits.find((h) => h.id === id);
      const current = target?.completedDates[todayKey] ?? 0;
      const willComplete = target ? current < target.targetPerDay : false;
      toggleHabitForDate(id, todayKey);
      if (willComplete) {
        void triggerSuccessHaptic(hapticsEnabled);
      } else {
        void triggerSelectionHaptic(hapticsEnabled);
      }
    },
    [habits, todayKey, toggleHabitForDate, hapticsEnabled]
  );

  const handleIncrement = useCallback(
    (id: string) => {
      incrementHabitForDate(id, todayKey);
      void triggerImpactHaptic(hapticsEnabled);
    },
    [todayKey, incrementHabitForDate, hapticsEnabled]
  );

  const handlePressCard = useCallback((id: string) => {
    router.push({ pathname: '/habit/[id]', params: { id } });
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      void deleteHabit(id);
      void triggerImpactHaptic(hapticsEnabled);
    },
    [deleteHabit, hapticsEnabled]
  );

  const renderItem = useCallback(
    ({ item }: { item: Habit }) => (
      <HabitCard
        habit={item}
        dateKey={todayKey}
        onToggle={handleToggle}
        onIncrement={handleIncrement}
        onPress={handlePressCard}
        onDelete={handleDelete}
      />
    ),
    [todayKey, handleToggle, handleIncrement, handlePressCard, handleDelete]
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            {formatReadableDate().toUpperCase()}
          </Text>
          <Text style={[styles.brand, { color: theme.text }]}>Today</Text>
        </View>

        <Pressable
          onPress={() => router.push('/create-habit')}
          style={[styles.addButton, { backgroundColor: theme.primarySoft }]}
          accessibilityRole="button"
          accessibilityLabel="Create new habit"
        >
          <Ionicons name="add" size={24} color={theme.primary} />
        </Pressable>
      </View>

      <FlatList
        data={filteredHabits}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => void syncData()}
            tintColor={theme.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <ProgressBanner progress={dailyProgress} />

            <View
              style={[
                styles.searchBar,
                {
                  backgroundColor: theme.surfaceElevated,
                },
              ]}
            >
              <Ionicons name="search" size={18} color={theme.textMuted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search habits..."
                placeholderTextColor={theme.textMuted}
                style={[styles.searchInput, { color: theme.text }]}
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              <Pressable
                onPress={() => setSelectedCategory('all')}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor:
                      selectedCategory === 'all' ? theme.primary : theme.surface,
                    borderColor:
                      selectedCategory === 'all' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color:
                        selectedCategory === 'all' ? '#FFFFFF' : theme.textSecondary,
                    },
                  ]}
                >
                  All
                </Text>
              </Pressable>

              {HABIT_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setSelectedCategory(cat.id)}
                    style={[
                      styles.filterPill,
                      {
                        backgroundColor: active ? cat.color : theme.surface,
                        borderColor: active ? cat.color : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        { color: active ? '#FFFFFF' : theme.textSecondary },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              Your Habits ({filteredHabits.length}) · Swipe left to delete
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Ionicons name="sparkles-outline" size={32} color={theme.primary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No habits found
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              {searchQuery || selectedCategory !== 'all'
                ? 'Try clearing your search or category filter.'
                : 'Tap "New" above to create your first daily habit.'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 38,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  emptyState: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
});
