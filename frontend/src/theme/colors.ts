export const colors = {
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',

  secondary: '#6B7280',
  secondaryLight: '#9CA3AF',
  secondaryDark: '#4B5563',

  background: '#FFFFFF',
  surface: '#F5F7FA',

  text: '#1A1D21',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',

  success: '#10B981',
  successLight: '#D1FAE5',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',

  border: '#E5E7EB',
  white: '#FFFFFF',
  grayDark: '#374151',
  grayDarker: '#1F2937',
} as const;

export type ColorKey = keyof typeof colors;
