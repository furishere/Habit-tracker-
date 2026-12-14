import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { DailyProgress } from '../types/habit';

interface ProgressBannerProps {
  progress: DailyProgress;
}

export function ProgressBanner({ progress }: ProgressBannerProps) {
  const { theme } = useTheme();
  const barWidth = useSharedValue(progress.percentage);

  useEffect(() => {
    barWidth.value = withTiming(progress.percentage, { duration: 400 });
  }, [progress.percentage, barWidth]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%`,
  }));

  const statusText =
    progress.totalCount === 0
      ? 'Add your first habit to get started'
      : progress.percentage === 100
        ? 'All habits completed today!'
        : `${progress.completedCount} of ${progress.totalCount} habits completed`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Daily Progress
          </Text>
          <Text style={[styles.status, { color: theme.text }]}>{statusText}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.percentage, { color: theme.primary }]}>
            {progress.percentage}%
          </Text>
        </View>
      </View>

      <View style={[styles.track, { backgroundColor: theme.surfaceElevated }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor:
                progress.percentage === 100 ? theme.success : theme.primary,
            },
            fillStyle,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  status: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  percentage: {
    fontSize: 15,
    fontWeight: '800',
  },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 14,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
