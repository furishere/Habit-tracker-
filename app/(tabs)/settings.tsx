import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useHabitStore } from '../../store/useHabitStore';
import { ThemeMode } from '../../types/habit';
import { requestNotificationPermissions } from '../../utils/notifications';

const THEME_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { theme, themeMode, setThemeMode } = useTheme();
  const preferences = useHabitStore((s) => s.preferences);
  const updatePreferences = useHabitStore((s) => s.updatePreferences);
  const resetAllData = useHabitStore((s) => s.resetAllData);

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          'Notifications Disabled',
          'Enable notifications in your device settings to receive daily habit reminders.'
        );
      }
    }
    updatePreferences({ notificationsEnabled: value });
  };

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will restore starter habits and clear your completions and preferences. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => void resetAllData(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Customize appearance, reminders, and storage
        </Text>

        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
          <View style={[styles.segmentedRow, { backgroundColor: theme.surfaceElevated }]}>
            {THEME_OPTIONS.map((opt) => {
              const active = themeMode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setThemeMode(opt.id)}
                  style={[
                    styles.segmentBtn,
                    active && {
                      backgroundColor: theme.surface,
                      shadowColor: '#000',
                      shadowOpacity: 0.12,
                      shadowRadius: 3,
                      shadowOffset: { width: 0, height: 1 },
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? theme.text : theme.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Device & Reminders</Text>

          <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={20} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Habit Reminders
                </Text>
                <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                  Schedule daily local notifications
                </Text>
              </View>
            </View>
            <Switch
              value={preferences.notificationsEnabled}
              onValueChange={(val) => void handleToggleNotifications(val)}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="phone-portrait-outline" size={20} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Haptic Feedback
                </Text>
                <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                  Tactile response on habit completion
                </Text>
              </View>
            </View>
            <Switch
              value={preferences.hapticsEnabled}
              onValueChange={(val) => updatePreferences({ hapticsEnabled: val })}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Data Management</Text>
          <Pressable
            onPress={handleReset}
            style={[styles.dangerButton, { backgroundColor: theme.dangerSoft }]}
          >
            <Ionicons name="refresh-outline" size={18} color={theme.danger} />
            <Text style={[styles.dangerText, { color: theme.danger }]}>
              Reset All Habits & Progress
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.versionText, { color: theme.textMuted }]}>
          Habitly v1.0.0 · Offline-first Expo SDK 58
        </Text>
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
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  segmentedRow: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  dangerText: {
    fontSize: 14,
    fontWeight: '700',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
  },
});
