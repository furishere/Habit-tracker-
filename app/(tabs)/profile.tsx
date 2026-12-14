import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useHabitStats } from '../../hooks/useHabitStats';
import { useHabitStore } from '../../store/useHabitStore';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const user = useHabitStore((s) => s.user);
  const habits = useHabitStore((s) => s.habits);
  const isSyncing = useHabitStore((s) => s.isSyncing);
  const updateProfile = useHabitStore((s) => s.updateProfile);
  const syncData = useHabitStore((s) => s.syncData);
  const logout = useHabitStore((s) => s.logout);

  const { summary } = useHabitStats(habits);

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [bioInput, setBioInput] = useState(user.bio);

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Required',
        'Please allow photo library access to upload a profile picture.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      updateProfile({ avatarUri: result.assets[0].uri });
    }
  };

  const handleSaveProfile = () => {
    const trimmedName = nameInput.trim();
    if (trimmedName.length < 2) {
      Alert.alert('Invalid Name', 'Name must be at least 2 characters.');
      return;
    }
    updateProfile({ name: trimmedName, bio: bioInput.trim() });
    setEditing(false);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.screenTitle, { color: theme.text }]}>Profile</Text>

        <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Pressable onPress={() => void handlePickAvatar()} style={styles.avatarWrap}>
            {user.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name="person" size={36} color={theme.primary} />
              </View>
            )}
            <View style={[styles.cameraBadge, { backgroundColor: theme.primary }]}>
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </View>
          </Pressable>

          {editing ? (
            <View style={styles.editForm}>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Your name"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
              />
              <TextInput
                value={bioInput}
                onChangeText={setBioInput}
                placeholder="Your motto or bio"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
              />
              <View style={styles.editActions}>
                <Pressable
                  onPress={() => setEditing(false)}
                  style={[styles.secondaryBtn, { borderColor: theme.border }]}
                >
                  <Text style={[styles.secondaryBtnText, { color: theme.textSecondary }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveProfile}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.primaryBtnText}>Save</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.profileInfo}>
              <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
              <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
              {user.bio ? (
                <Text style={[styles.bio, { color: theme.textMuted }]}>{user.bio}</Text>
              ) : null}
              <Pressable
                onPress={() => {
                  setNameInput(user.name);
                  setBioInput(user.bio);
                  setEditing(true);
                }}
                style={[styles.editPill, { backgroundColor: theme.surfaceElevated }]}
              >
                <Ionicons name="create-outline" size={14} color={theme.text} />
                <Text style={[styles.editPillText, { color: theme.text }]}>Edit Profile</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Account & Cloud Sync</Text>
          <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
            {user.isAuthenticated
              ? `Signed in as ${user.email}${user.lastSyncedAt ? ` · Synced ${new Date(user.lastSyncedAt).toLocaleTimeString()}` : ''}`
              : 'Sign in or create an account to back up and sync your habits across devices.'}
          </Text>

          {user.isAuthenticated ? (
            <View style={styles.rowActions}>
              <Pressable
                onPress={() => void syncData()}
                disabled={isSyncing}
                style={[styles.primaryBtn, { backgroundColor: theme.primary, flex: 1 }]}
              >
                {isSyncing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Sync Now</Text>
                )}
              </Pressable>
              <Pressable
                onPress={logout}
                style={[styles.secondaryBtn, { borderColor: theme.danger }]}
              >
                <Text style={[styles.secondaryBtnText, { color: theme.danger }]}>Log Out</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => router.push('/auth')}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.primaryBtnText}>Sign In / Register</Text>
            </Pressable>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Milestones & Badges</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badgeItem, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons
                name="ribbon"
                size={22}
                color={summary.totalHabits >= 1 ? theme.primary : theme.textMuted}
              />
              <Text style={[styles.badgeTitle, { color: theme.text }]}>Starter</Text>
              <Text style={[styles.badgeSub, { color: theme.textMuted }]}>1+ Habit</Text>
            </View>

            <View style={[styles.badgeItem, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons
                name="flame"
                size={22}
                color={summary.bestStreak >= 3 ? '#F97316' : theme.textMuted}
              />
              <Text style={[styles.badgeTitle, { color: theme.text }]}>On Fire</Text>
              <Text style={[styles.badgeSub, { color: theme.textMuted }]}>3d Streak</Text>
            </View>

            <View style={[styles.badgeItem, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons
                name="trophy"
                size={22}
                color={summary.totalCompletions >= 10 ? '#F59E0B' : theme.textMuted}
              />
              <Text style={[styles.badgeTitle, { color: theme.text }]}>Consistent</Text>
              <Text style={[styles.badgeSub, { color: theme.textMuted }]}>10+ Done</Text>
            </View>
          </View>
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
  screenTitle: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 16,
  },
  profileCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
  },
  avatarPlaceholder: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
  },
  email: {
    fontSize: 13,
    marginTop: 2,
  },
  bio: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 12,
  },
  editPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  editForm: {
    width: '100%',
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 19,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  badgeItem: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  badgeTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  badgeSub: {
    fontSize: 11,
    marginTop: 2,
  },
});
