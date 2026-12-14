export interface ThemePalette {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  success: string;
  successSoft: string;
  warning: string;
  danger: string;
  dangerSoft: string;
  tabBar: string;
  tabBarBorder: string;
  statusBarStyle: 'light' | 'dark';
}

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#0A0F1A',
  surface: '#131B2E',
  surfaceElevated: '#1C2740',
  border: 'rgba(148, 163, 184, 0.22)',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#2EC4B6',
  primarySoft: 'rgba(46, 196, 182, 0.16)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  warning: '#FFB703',
  danger: '#FF5C77',
  dangerSoft: 'rgba(255, 92, 119, 0.16)',
  tabBar: '#0E1525',
  tabBarBorder: 'rgba(148, 163, 184, 0.18)',
  statusBarStyle: 'light',
};

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F0F4F8',
  surface: '#FFFFFF',
  surfaceElevated: '#E2E8F0',
  border: 'rgba(15, 23, 42, 0.12)',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: '#0D9488',
  primarySoft: 'rgba(13, 148, 136, 0.12)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.12)',
  warning: '#F59E0B',
  danger: '#E11D48',
  dangerSoft: 'rgba(225, 29, 72, 0.12)',
  tabBar: '#FFFFFF',
  tabBarBorder: 'rgba(15, 23, 42, 0.1)',
  statusBarStyle: 'dark',
};
