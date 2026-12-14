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
  background: '#000000',
  surface: '#1C1C1E',
  surfaceElevated: '#2C2C2E',
  border: 'rgba(84, 84, 88, 0.55)',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  textMuted: '#636366',
  primary: '#0A84FF',
  primarySoft: 'rgba(10, 132, 255, 0.16)',
  success: '#30D158',
  successSoft: 'rgba(48, 209, 88, 0.16)',
  warning: '#FF9F0A',
  danger: '#FF453A',
  dangerSoft: 'rgba(255, 69, 58, 0.16)',
  tabBar: '#121214',
  tabBarBorder: 'rgba(84, 84, 88, 0.45)',
  statusBarStyle: 'light',
};

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceElevated: '#E5E5EA',
  border: 'rgba(60, 60, 67, 0.16)',
  text: '#000000',
  textSecondary: '#8E8E93',
  textMuted: '#AEAEB2',
  primary: '#007AFF',
  primarySoft: 'rgba(0, 122, 255, 0.12)',
  success: '#34C759',
  successSoft: 'rgba(52, 199, 89, 0.12)',
  warning: '#FF9500',
  danger: '#FF3B30',
  dangerSoft: 'rgba(255, 59, 48, 0.12)',
  tabBar: '#F9F9FB',
  tabBarBorder: 'rgba(60, 60, 67, 0.18)',
  statusBarStyle: 'dark',
};
