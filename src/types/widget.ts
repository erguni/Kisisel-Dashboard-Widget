export type AccentKey = 'blue' | 'green' | 'purple' | 'orange';
export type TextScheme = 'auto' | 'blue' | 'green' | 'purple' | 'orange';
export type WidgetTheme = 'light' | 'dark';
export type WidgetShape = 'rounded' | 'square';
export type WidgetBackground = 'normal' | 'glass' | 'transparent';
export type ClockFormat = 'system' | '24h' | '12h';
export type DetailSection = 'storage' | 'ram' | 'weather' | null;
export type WidgetSizePreset = 'compact' | 'standard' | 'wide';
export type BackdropPreset = 'neutral' | 'sky' | 'slate' | 'forest';

export interface WidgetVisibility {
  battery: boolean;
  storage: boolean;
  ram: boolean;
  temperature: boolean;
  weather: boolean;
  calendar: boolean;
  clock: boolean;
  whatsapp: boolean;
  emails: boolean;
  events: boolean;
}

export interface WidgetPreferences {
  accent: AccentKey;
  textScheme: TextScheme;
  theme: WidgetTheme;
  shape: WidgetShape;
  background: WidgetBackground;
  clockFormat: ClockFormat;
  monthOffset: number;
  visibility: WidgetVisibility;
  selectedCalendarIds: number[] | null;
}

export interface WhatsAppMessage {
  id: string;
  notificationKey: string;
  sender: string;
  msg: string;
  time: string;
}

export interface EmailNotification {
  notificationKey: string;
  sender: string;
  subject: string;
  time: string;
}

export interface DashboardCalendar {
  id: number;
  name: string;
  accountName: string;
}

export interface CalendarEvent {
  id: number;
  calendarId: number;
  title: string;
  timeLabel: string;
  allDay: boolean;
}

export interface WeatherState {
  val: string;
  desc: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  isLoading: boolean;
  lastUpdated: string | null;
}

export interface DeviceStats {
  batteryLevel: number;
  isCharging: boolean;
  storageTotalBytes: number;
  storageUsedBytes: number;
  storageFreeBytes: number;
  storageUsedPct: number;
  ramTotalBytes: number;
  ramUsedBytes: number;
  ramFreeBytes: number;
  ramUsedPct: number;
  temperatureC: number;
}

export interface PermissionState {
  notificationsEnabled: boolean;
  gmailNotificationsEnabled: boolean;
  whatsappNotificationsEnabled: boolean;
  calendarEnabled: boolean;
  locationEnabled: boolean;
}

export interface ActiveInspectionItem {
  type: 'whatsapp' | 'email' | 'event' | 'clock' | 'calendar';
  title: string;
  subtitle: string;
  meta?: string;
}
