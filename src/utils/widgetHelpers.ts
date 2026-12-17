import type { ClockFormat } from '../types/widget';

export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(1)} ${units[unit]}`;
}

export function isEmailSummary(text: string): boolean {
  return /^\d+\s+(new\s+)?(messages?|ileti|iletişim)$/i.test(text.trim());
}

export function isNotificationSummary(text: string): boolean {
  return /^\d+\s+(new\s+)?(messages?|yeni mesaj|yeni mesajınız|mesajlar?)$/i.test(text.trim());
}

export function mapWeatherCode(code: number): { emoji: string; desc: string } {
  switch (code) {
    case 0:
      return { emoji: '☀️', desc: 'Güneşli' };
    case 1:
    case 2:
      return { emoji: '⛅', desc: 'Parçalı Bulutlu' };
    case 3:
      return { emoji: '☁️', desc: 'Bulutlu' };
    case 45:
    case 48:
      return { emoji: '🌫️', desc: 'Sisli' };
    case 51:
    case 53:
    case 55:
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return { emoji: '🌧️', desc: 'Yağmurlu' };
    case 71:
    case 73:
    case 75:
    case 85:
    case 86:
      return { emoji: '❄️', desc: 'Karlı' };
    case 95:
    case 96:
    case 99:
      return { emoji: '⛈️', desc: 'Fırtınalı' };
    default:
      return { emoji: '🌤️', desc: 'Açık' };
  }
}

export interface CalendarGridData {
  monthTitle: string;
  weeks: (number | null)[][];
  todayDay: number | null;
}

export const TURKISH_WEEKDAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'] as const;

export function buildMonthCalendarGrid(monthOffset: number, referenceDate = new Date()): CalendarGridData {
  const target = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + monthOffset, 1);
  const year = target.getFullYear();
  const month = target.getMonth();

  const rawTitle = new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
  }).format(target);
  const monthTitle = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

  // Monday = 0, ..., Sunday = 6 (matches Android ((DAY_OF_WEEK + 5) % 7))
  const firstDayJs = target.getDay(); // 0=Sun..6=Sat
  const firstDayOfWeek = (firstDayJs + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks: (number | null)[][] = [];
  for (let weekIndex = 0; weekIndex < 6; weekIndex++) {
    const firstIndex = weekIndex * 7;
    if (firstIndex >= firstDayOfWeek + daysInMonth) {
      break;
    }
    const row: (number | null)[] = [];
    for (let dayCol = 0; dayCol < 7; dayCol++) {
      const cellIndex = firstIndex + dayCol;
      const dayNumber = cellIndex - firstDayOfWeek + 1;
      row.push(dayNumber >= 1 && dayNumber <= daysInMonth ? dayNumber : null);
    }
    weeks.push(row);
  }

  const todayDay = monthOffset === 0 ? referenceDate.getDate() : null;

  return {
    monthTitle,
    weeks,
    todayDay,
  };
}

export function formatWidgetClock(date: Date, clockFormat: ClockFormat): string {
  if (clockFormat === '24h') {
    return new Intl.DateTimeFormat('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  }
  if (clockFormat === '12h') {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatWidgetDate(date: Date): string {
  const formatted = new Intl.DateTimeFormat('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortTime(date = new Date()): string {
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}
