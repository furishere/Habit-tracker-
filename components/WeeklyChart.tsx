import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { DayStat } from '../types/habit';

interface WeeklyChartProps {
  data: DayStat[];
  title?: string;
}

export function WeeklyChart({ data, title = 'Last 7 Days' }: WeeklyChartProps) {
  const { theme } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState<number>(Math.max(0, data.length - 1));
  const selected = data[selectedIndex];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {selected ? (
          <Text style={[styles.detail, { color: theme.primary }]}>
            {selected.label}: {selected.completed}/{selected.total} ({selected.rate}%)
          </Text>
        ) : null}
      </View>

      <View style={styles.barsRow}>
        {data.map((item, index) => {
          const isSelected = index === selectedIndex;
          const heightPct = Math.max(8, item.rate);
          return (
            <Pressable
              key={item.date}
              onPress={() => setSelectedIndex(index)}
              style={styles.barColumn}
            >
              <View style={[styles.barTrack, { backgroundColor: theme.surfaceElevated }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: isSelected
                        ? theme.primary
                        : item.rate === 100
                          ? theme.success
                          : `${theme.primary}80`,
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.barLabel,
                  {
                    color: isSelected ? theme.text : theme.textMuted,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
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
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  detail: {
    fontSize: 13,
    fontWeight: '600',
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    gap: 8,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 28,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 8,
  },
  barLabel: {
    fontSize: 11,
    marginTop: 6,
  },
});
