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
  background: '#09090B',
  surface: '#18181B',
  surfaceElevated: '#27272A',
  border: 'rgba(161, 161, 170, 0.22)',
  text: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  primary: '#3B82F6',
  primarySoft: 'rgba(59, 130, 246, 0.16)',
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.16)',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  tabBar: '#09090B',
  tabBarBorder: 'rgba(161, 161, 170, 0.18)',
  statusBarStyle: 'light',
};

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F4F4F5',
  surface: '#FFFFFF',
  surfaceElevated: '#E4E4E7',
  border: 'rgba(24, 24, 27, 0.12)',
  text: '#09090B',
  textSecondary: '#52525B',
  textMuted: '#A1A1AA',
  primary: '#2563EB',
  primarySoft: 'rgba(37, 99, 235, 0.12)',
  success: '#16A34A',
  successSoft: 'rgba(22, 163, 74, 0.12)',
  warning: '#D97706',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  tabBar: '#FFFFFF',
  tabBarBorder: 'rgba(24, 24, 27, 0.1)',
  statusBarStyle: 'dark',
};
