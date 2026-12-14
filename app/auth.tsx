import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { loginSchema, registerSchema } from '../schemas/habitSchema';
import { useHabitStore } from '../store/useHabitStore';

export default function AuthScreen() {
  const { theme } = useTheme();
  const login = useHabitStore((s) => s.login);
  const register = useHabitStore((s) => s.register);
  const authLoading = useHabitStore((s) => s.authLoading);
  const authError = useHabitStore((s) => s.authError);
  const clearAuthError = useHabitStore((s) => s.clearAuthError);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    clearAuthError();
    const schema = mode === 'login' ? loginSchema : registerSchema;
    const payload =
      mode === 'login' ? { email, password } : { name, email, password };
    const parsed = schema.safeParse(payload);

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    const ok =
      mode === 'login'
        ? await login(email.trim(), password)
        : await register(name.trim(), email.trim(), password);

    if (ok) {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: theme.text }]}>
          {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Sync your habits and streaks across devices.
        </Text>

        <View style={[styles.tabRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Pressable
            onPress={() => {
              setMode('login');
              setFieldErrors({});
              clearAuthError();
            }}
            style={[
              styles.tabBtn,
              mode === 'login' && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'login' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              Sign In
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('register');
              setFieldErrors({});
              clearAuthError();
            }}
            style={[
              styles.tabBtn,
              mode === 'register' && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'register' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              Register
            </Text>
          </Pressable>
        </View>

        {authError ? (
          <View style={[styles.errorBanner, { backgroundColor: theme.dangerSoft }]}>
            <Text style={[styles.errorBannerText, { color: theme.danger }]}>
              {authError}
            </Text>
          </View>
        ) : null}

        {mode === 'register' ? (
          <>
            <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Alex Morgan"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: fieldErrors.name ? theme.danger : theme.border,
                  color: theme.text,
                },
              ]}
            />
            {fieldErrors.name ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.name}
              </Text>
            ) : null}
          </>
        ) : null}

        <Text style={[styles.label, { color: theme.text }]}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          style={[
            styles.input,
            {
              backgroundColor: theme.surface,
              borderColor: fieldErrors.email ? theme.danger : theme.border,
              color: theme.text,
            },
          ]}
        />
        {fieldErrors.email ? (
          <Text style={[styles.fieldError, { color: theme.danger }]}>
            {fieldErrors.email}
          </Text>
        ) : null}

        <Text style={[styles.label, { color: theme.text }]}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Minimum 6 characters"
          placeholderTextColor={theme.textMuted}
          secureTextEntry
          style={[
            styles.input,
            {
              backgroundColor: theme.surface,
              borderColor: fieldErrors.password ? theme.danger : theme.border,
              color: theme.text,
            },
          ]}
        />
        {fieldErrors.password ? (
          <Text style={[styles.fieldError, { color: theme.danger }]}>
            {fieldErrors.password}
          </Text>
        ) : null}

        <Pressable
          onPress={() => void handleSubmit()}
          disabled={authLoading}
          style={[styles.submitBtn, { backgroundColor: theme.primary }]}
        >
          {authLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </Text>
          )}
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
  title: {
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  tabRow: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  errorBanner: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  fieldError: {
    fontSize: 12,
    marginTop: 4,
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
