import type { AccentKey, TextScheme, WidgetBackground, WidgetShape, WidgetTheme } from '../types/widget';

export interface PaletteOption {
  key: AccentKey;
  label: string;
  hex: string;
}

export const ACCENT_PALETTES: PaletteOption[] = [
  { key: 'blue', label: 'Mavi', hex: 'rgb(41, 98, 255)' },
  { key: 'green', label: 'Yeşil', hex: 'rgb(0, 168, 89)' },
  { key: 'purple', label: 'Mor', hex: 'rgb(124, 77, 255)' },
  { key: 'orange', label: 'Turuncu', hex: 'rgb(239, 108, 0)' },
];

export const TEXT_SCHEME_OPTIONS: { label: string; value: TextScheme }[] = [
  { label: 'Otomatik', value: 'auto' },
  { label: 'Mavi', value: 'blue' },
  { label: 'Yeşil', value: 'green' },
  { label: 'Mor', value: 'purple' },
  { label: 'Turuncu', value: 'orange' },
];

export function getAccentColor(accent: AccentKey): string {
  switch (accent) {
    case 'green':
      return 'rgb(0, 168, 89)';
    case 'purple':
      return 'rgb(124, 77, 255)';
    case 'orange':
      return 'rgb(239, 108, 0)';
    default:
      return 'rgb(41, 98, 255)';
  }
}

export function getPrimaryTextColor(isDark: boolean, scheme: TextScheme): string {
  switch (scheme) {
    case 'blue':
      return isDark ? 'rgb(187, 215, 255)' : 'rgb(18, 58, 112)';
    case 'green':
      return isDark ? 'rgb(185, 246, 202)' : 'rgb(20, 83, 45)';
    case 'purple':
      return isDark ? 'rgb(225, 190, 231)' : 'rgb(74, 35, 90)';
    case 'orange':
      return isDark ? 'rgb(255, 204, 128)' : 'rgb(102, 60, 0)';
    default:
      return isDark ? 'rgb(244, 244, 244)' : 'rgb(17, 17, 17)';
  }
}

export function getSecondaryTextColor(isDark: boolean, scheme: TextScheme): string {
  switch (scheme) {
    case 'blue':
      return isDark ? 'rgb(202, 216, 235)' : 'rgb(53, 88, 120)';
    case 'green':
      return isDark ? 'rgb(200, 230, 206)' : 'rgb(53, 99, 74)';
    case 'purple':
      return isDark ? 'rgb(234, 220, 240)' : 'rgb(97, 68, 108)';
    case 'orange':
      return isDark ? 'rgb(255, 224, 178)' : 'rgb(118, 82, 30)';
    default:
      return isDark ? 'rgb(209, 209, 209)' : 'rgb(51, 51, 51)';
  }
}

export function getWidgetSurfaceStyle(
  theme: WidgetTheme,
  shape: WidgetShape,
  background: WidgetBackground
): {
  backgroundColor: string;
  border: string;
  borderRadius: string;
  backdropFilter?: string;
} {
  const isDark = theme === 'dark';
  const borderRadius = shape === 'rounded' ? '28px' : '0px';

  if (background === 'transparent') {
    return {
      backgroundColor: 'transparent',
      border: '1px solid transparent',
      borderRadius,
    };
  }

  if (background === 'glass') {
    return {
      backgroundColor: isDark ? 'rgba(56, 58, 64, 0.50)' : 'rgba(255, 255, 255, 0.50)',
      border: isDark
        ? '1px solid rgba(255, 255, 255, 0.33)'
        : '1px solid rgba(255, 255, 255, 0.40)',
      borderRadius,
      backdropFilter: 'blur(16px)',
    };
  }

  return {
    backgroundColor: isDark ? 'rgba(29, 31, 36, 0.80)' : 'rgba(236, 238, 233, 0.80)',
    border: isDark
      ? '1px solid rgba(255, 255, 255, 0.08)'
      : '1px solid rgba(15, 23, 42, 0.08)',
    borderRadius,
    backdropFilter: 'blur(8px)',
  };
}
