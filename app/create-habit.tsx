import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  HABIT_CATEGORIES,
  HABIT_COLORS,
  HABIT_FREQUENCIES,
} from '../constants/categories';
import { useTheme } from '../context/ThemeContext';
import { habitFormSchema } from '../schemas/habitSchema';
import { useHabitStore } from '../store/useHabitStore';
import { HabitCategory, HabitFrequency } from '../types/habit';
import { formatTime } from '../utils/dates';

export default function CreateHabitScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { theme } = useTheme();
  const existing = useHabitStore((s) =>
    id ? s.habits.find((h) => h.id === id) : undefined
  );
  const addHabit = useHabitStore((s) => s.addHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [category, setCategory] = useState<HabitCategory>(
    existing?.category ?? 'health'
  );
  const [frequency, setFrequency] = useState<HabitFrequency>(
    existing?.frequency ?? 'daily'
  );
  const [targetPerDay, setTargetPerDay] = useState<number>(
    existing?.targetPerDay ?? 1
  );
  const [color, setColor] = useState<string>(existing?.color ?? HABIT_COLORS[0]);
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(
    Boolean(existing?.reminderTime)
  );
  const [reminderHour, setReminderHour] = useState<number>(
    existing?.reminderTime?.hour ?? 9
  );
  const [reminderMinute, setReminderMinute] = useState<number>(
    existing?.reminderTime?.minute ?? 0
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const parsed = habitFormSchema.safeParse({
      title,
      description,
      category,
      frequency,
      targetPerDay,
      color,
      reminderEnabled,
      reminderHour,
      reminderMinute,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const payload = {
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      frequency: parsed.data.frequency,
      targetPerDay: parsed.data.targetPerDay,
      color: parsed.data.color,
      reminderTime: parsed.data.reminderEnabled
        ? { hour: parsed.data.reminderHour, minute: parsed.data.reminderMinute }
        : null,
    };

    if (existing) {
      await updateHabit(existing.id, payload);
    } else {
      await addHabit(payload);
    }

    setSubmitting(false);
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title: existing ? 'Edit Habit' : 'New Habit',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.label, { color: theme.text }]}>Habit Name *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Morning Meditation"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: theme.surface,
              borderColor: errors.title ? theme.danger : theme.border,
              color: theme.text,
            },
          ]}
        />
        {errors.title ? (
          <Text style={[styles.errorText, { color: theme.danger }]}>{errors.title}</Text>
        ) : null}

        <Text style={[styles.label, { color: theme.text }]}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Optional details or motivation"
          placeholderTextColor={theme.textMuted}
          multiline
          numberOfLines={3}
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: theme.surface,
              borderColor: errors.description ? theme.danger : theme.border,
              color: theme.text,
            },
          ]}
        />
        {errors.description ? (
          <Text style={[styles.errorText, { color: theme.danger }]}>
            {errors.description}
          </Text>
        ) : null}

        <Text style={[styles.label, { color: theme.text }]}>Category</Text>
        <View style={styles.chipGrid}>
          {HABIT_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => {
                  setCategory(cat.id);
                  setColor(cat.color);
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? cat.color : theme.surface,
                    borderColor: active ? cat.color : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={cat.icon as keyof typeof Ionicons.glyphMap}
                  size={15}
                  color={active ? '#FFFFFF' : cat.color}
                />
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Frequency</Text>
        <View style={styles.freqGrid}>
          {HABIT_FREQUENCIES.map((freq) => {
            const active = frequency === freq.id;
            return (
              <Pressable
                key={freq.id}
                onPress={() => setFrequency(freq.id)}
                style={[
                  styles.freqBtn,
                  {
                    backgroundColor: active ? theme.primarySoft : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.freqText,
                    { color: active ? theme.primary : theme.textSecondary },
                  ]}
                >
                  {freq.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Daily Target</Text>
        <View
          style={[
            styles.stepperCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.stepperLabel, { color: theme.textSecondary }]}>
            Completions per day
          </Text>
          <View style={styles.stepperControls}>
            <Pressable
              onPress={() => setTargetPerDay((n) => Math.max(1, n - 1))}
              style={[styles.stepBtn, { backgroundColor: theme.surfaceElevated }]}
            >
              <Ionicons name="remove" size={18} color={theme.text} />
            </Pressable>
            <Text style={[styles.stepValue, { color: theme.text }]}>
              {targetPerDay}
            </Text>
            <Pressable
              onPress={() => setTargetPerDay((n) => Math.min(20, n + 1))}
              style={[styles.stepBtn, { backgroundColor: theme.surfaceElevated }]}
            >
              <Ionicons name="add" size={18} color={theme.text} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Accent Color</Text>
        <View style={styles.colorRow}>
          {HABIT_COLORS.map((hex) => (
            <Pressable
              key={hex}
              onPress={() => setColor(hex)}
              style={[
                styles.colorDot,
                {
                  backgroundColor: hex,
                  borderWidth: color === hex ? 3 : 0,
                  borderColor: '#FFFFFF',
                },
              ]}
            />
          ))}
        </View>

        <View
          style={[
            styles.reminderCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.reminderTop}>
            <View>
              <Text style={[styles.reminderTitle, { color: theme.text }]}>
                Daily Reminder
              </Text>
              <Text style={[styles.reminderSub, { color: theme.textMuted }]}>
                Notify me at {formatTime(reminderHour, reminderMinute)}
              </Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>

          {reminderEnabled ? (
            <View style={styles.timeAdjustRow}>
              <Pressable
                onPress={() => setReminderHour((h) => (h + 23) % 24)}
                style={[styles.timeChip, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={[styles.timeChipText, { color: theme.text }]}>-1 hr</Text>
              </Pressable>
              <Pressable
                onPress={() => setReminderHour((h) => (h + 1) % 24)}
                style={[styles.timeChip, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={[styles.timeChipText, { color: theme.text }]}>+1 hr</Text>
              </Pressable>
              <Pressable
                onPress={() => setReminderMinute((m) => (m + 15) % 60)}
                style={[styles.timeChip, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={[styles.timeChipText, { color: theme.text }]}>+15 min</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={() => void handleSubmit()}
          disabled={submitting}
          style={[styles.submitBtn, { backgroundColor: color }]}
        >
          <Text style={styles.submitBtnText}>
            {submitting
              ? 'Saving...'
              : existing
                ? 'Save Changes'
                : 'Create Habit'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  freqGrid: {
    gap: 8,
  },
  freqBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  freqText: {
    fontSize: 14,
    fontWeight: '600',
  },
  stepperCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '800',
    minWidth: 24,
    textAlign: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  reminderCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 18,
  },
  reminderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  reminderSub: {
    fontSize: 12,
    marginTop: 2,
  },
  timeAdjustRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  timeChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 24,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
