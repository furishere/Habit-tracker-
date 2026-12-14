import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { getCategoryMeta } from '../constants/categories';
import { useTheme } from '../context/ThemeContext';
import { Habit } from '../types/habit';
import { calculateStreak } from '../utils/dates';

interface HabitCardProps {
  habit: Habit;
  dateKey: string;
  onToggle: (id: string) => void;
  onIncrement: (id: string) => void;
  onPress: (id: string) => void;
  onDelete: (id: string) => void;
}

const SWIPE_DELETE_THRESHOLD = -85;

function HabitCardComponent({
  habit,
  dateKey,
  onToggle,
  onIncrement,
  onPress,
  onDelete,
}: HabitCardProps) {
  const { theme } = useTheme();
  const category = getCategoryMeta(habit.category);
  const count = habit.completedDates[dateKey] ?? 0;
  const completed = count >= habit.targetPerDay;
  const progress = Math.min(1, count / Math.max(1, habit.targetPerDay));
  const streak = calculateStreak(habit);

  const translateX = useSharedValue(0);
  const checkScale = useSharedValue(1);
  const progressWidth = useSharedValue(progress);

  useEffect(() => {
    progressWidth.value = withTiming(progress, { duration: 280 });
  }, [progress, progressWidth]);

  useEffect(() => {
    if (completed) {
      checkScale.value = withSpring(1.18, { damping: 10 }, () => {
        checkScale.value = withSpring(1);
      });
    }
  }, [completed, checkScale]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -120);
      } else {
        translateX.value = 0;
      }
    })
    .onEnd(() => {
      if (translateX.value < SWIPE_DELETE_THRESHOLD) {
        translateX.value = withTiming(-400, { duration: 180 }, (finished) => {
          if (finished) {
            runOnJS(onDelete)(habit.id);
          }
        });
      } else {
        translateX.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressWidth.value * 100)}%`,
  }));

  const handleActionPress = () => {
    if (habit.targetPerDay > 1 && !completed) {
      onIncrement(habit.id);
    } else {
      onToggle(habit.id);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.deleteBackdrop, { backgroundColor: theme.danger }]}>
        <Ionicons name="trash" size={19} color="#FFFFFF" />
        <Text style={styles.deleteText}>Delete</Text>
      </View>

      <GestureDetector gesture={panGesture}>
        <Animated.View style={cardStyle}>
          <Pressable
            onPress={() => onPress(habit.id)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: theme.surface,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <View style={styles.topRow}>
              <Animated.View style={checkAnimatedStyle}>
                <Pressable
                  onPress={handleActionPress}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={
                    completed ? `Mark ${habit.title} incomplete` : `Complete ${habit.title}`
                  }
                  style={[
                    styles.checkButton,
                    {
                      backgroundColor: completed ? habit.color : 'transparent',
                      borderColor: completed ? habit.color : theme.textMuted,
                    },
                  ]}
                >
                  {completed ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  ) : habit.targetPerDay > 1 ? (
                    <Text style={[styles.stepText, { color: habit.color }]}>+</Text>
                  ) : null}
                </Pressable>
              </Animated.View>

              <View style={styles.info}>
                <View style={styles.titleRow}>
                  <Text
                    style={[
                      styles.title,
                      {
                        color: completed ? theme.textSecondary : theme.text,
                        textDecorationLine: completed ? 'line-through' : 'none',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {habit.title}
                  </Text>
                  {streak > 0 ? (
                    <View style={[styles.streakPill, { backgroundColor: theme.surfaceElevated }]}>
                      <Ionicons name="flame" size={11} color="#FF9F0A" />
                      <Text style={[styles.streakText, { color: theme.textSecondary }]}>
                        {streak}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.subRow}>
                  <Text style={[styles.categoryLabel, { color: habit.color }]}>
                    {category.label}
                  </Text>
                  {habit.targetPerDay > 1 ? (
                    <Text style={[styles.countText, { color: theme.textSecondary }]}>
                      · {count}/{habit.targetPerDay} today
                    </Text>
                  ) : habit.description ? (
                    <Text
                      style={[styles.description, { color: theme.textSecondary }]}
                      numberOfLines={1}
                    >
                      · {habit.description}
                    </Text>
                  ) : null}
                </View>
              </View>

              <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
            </View>

            {habit.targetPerDay > 1 ? (
              <View style={[styles.progressTrack, { backgroundColor: theme.surfaceElevated }]}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    { backgroundColor: habit.color },
                    progressBarStyle,
                  ]}
                />
              </View>
            ) : null}
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default React.memo(HabitCardComponent);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  deleteBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 20,
    gap: 6,
  },
  deleteText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  card: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 17,
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  streakText: {
    fontSize: 11,
    fontWeight: '700',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  description: {
    fontSize: 12,
    flex: 1,
  },
  progressTrack: {
    height: 3,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 10,
    marginLeft: 38,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
});
