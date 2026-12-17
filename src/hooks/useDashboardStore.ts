import { useCallback, useEffect, useMemo, useState } from 'react';
import { readDeviceStats } from '../services/deviceMetricsService';
import { fetchOpenMeteoWeather, getBrowserCoordinates } from '../services/weatherService';
import type {
  ActiveInspectionItem,
  CalendarEvent,
  DashboardCalendar,
  DetailSection,
  DeviceStats,
  EmailNotification,
  PermissionState,
  WeatherState,
  WhatsAppMessage,
  WidgetPreferences,
  WidgetVisibility,
} from '../types/widget';
import {
  formatShortTime,
  isEmailSummary,
  isNotificationSummary,
} from '../utils/widgetHelpers';

const STORAGE_KEYS = {
  PREFS: 'wa_widget_prefs',
  WA_HISTORY: 'wa_history_json',
  EMAIL_HISTORY: 'email_history_json',
  EVENTS: 'dashboard_events_json',
  PERMISSIONS: 'dashboard_permissions_json',
  WEATHER: 'dashboard_weather_json',
} as const;

const MAX_MESSAGES = 15;
const MAX_EMAILS = 10;

const DEFAULT_PREFERENCES: WidgetPreferences = {
  accent: 'blue',
  textScheme: 'auto',
  theme: 'light',
  shape: 'rounded',
  background: 'normal',
  clockFormat: 'system',
  monthOffset: 0,
  visibility: {
    battery: true,
    storage: true,
    ram: true,
    temperature: true,
    weather: true,
    calendar: true,
    clock: true,
    whatsapp: true,
    emails: true,
    events: true,
  },
  selectedCalendarIds: null,
};

const DEFAULT_CALENDARS: DashboardCalendar[] = [
  { id: 1, name: 'Kişisel', accountName: 'ergun@gmail.com' },
  { id: 2, name: 'İş Takvimi', accountName: 'ergun@sirket.com' },
  { id: 3, name: 'Türkiye Tatilleri', accountName: 'Takvim' },
];

const DEFAULT_WA_MESSAGES: WhatsAppMessage[] = [
  {
    id: 'seed-wa-1',
    notificationKey: 'wa-key-1',
    sender: 'Ayşe Yılmaz',
    msg: 'Toplantı sunumunu paylaştım, göz atabildin mi?',
    time: '09:42',
  },
  {
    id: 'seed-wa-2',
    notificationKey: 'wa-key-2',
    sender: 'Proje Grubu',
    msg: 'Mehmet: Akşamki sürüm kontrolü 18:30’a alındı.',
    time: '09:15',
  },
  {
    id: 'seed-wa-3',
    notificationKey: 'wa-key-3',
    sender: 'Can Demir',
    msg: 'Öğle yemeği için 12:30 uygun mu?',
    time: '08:50',
  },
];

const DEFAULT_EMAILS: EmailNotification[] = [
  {
    notificationKey: 'gmail-key-1',
    sender: 'GitHub',
    subject: '[Kisisel-Dashboard-Widget] Yeni pull request incelemesi',
    time: '09:30',
  },
  {
    notificationKey: 'gmail-key-2',
    sender: 'Takvim Hatırlatıcı',
    subject: 'Haftalık planlama oturumu 10:30’da başlıyor',
    time: '08:45',
  },
];

const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: 101,
    calendarId: 2,
    title: 'Sprint Planlama Toplantısı',
    timeLabel: '10:30',
    allDay: false,
  },
  {
    id: 102,
    calendarId: 1,
    title: 'Diş Hekimi Randevusu',
    timeLabel: '14:00',
    allDay: false,
  },
  {
    id: 103,
    calendarId: 3,
    title: 'Haftalık Rapor Teslimi',
    timeLabel: 'Tüm gün',
    allDay: true,
  },
  {
    id: 104,
    calendarId: 2,
    title: 'Tasarım Gözden Geçirme',
    timeLabel: '16:15',
    allDay: false,
  },
];

const DEFAULT_PERMISSIONS: PermissionState = {
  notificationsEnabled: true,
  gmailNotificationsEnabled: true,
  whatsappNotificationsEnabled: true,
  calendarEnabled: true,
  locationEnabled: false,
};

const DEFAULT_WEATHER: WeatherState = {
  val: '24°C ☀️',
  desc: 'Güneşli',
  location: 'Konum izni verildiğinde bulunduğun yer',
  latitude: null,
  longitude: null,
  isLoading: false,
  lastUpdated: null,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useDashboardStore() {
  const [preferences, setPreferences] = useState<WidgetPreferences>(() => {
    const stored = readJson<Partial<WidgetPreferences>>(STORAGE_KEYS.PREFS, {});
    return {
      ...DEFAULT_PREFERENCES,
      ...stored,
      visibility: {
        ...DEFAULT_PREFERENCES.visibility,
        ...(stored.visibility ?? {}),
      },
    };
  });

  const [permissions, setPermissions] = useState<PermissionState>(() =>
    readJson<PermissionState>(STORAGE_KEYS.PERMISSIONS, DEFAULT_PERMISSIONS)
  );

  const [whatsappMessages, setWhatsappMessages] = useState<WhatsAppMessage[]>(() =>
    readJson<WhatsAppMessage[]>(STORAGE_KEYS.WA_HISTORY, DEFAULT_WA_MESSAGES)
  );

  const [emails, setEmails] = useState<EmailNotification[]>(() =>
    readJson<EmailNotification[]>(STORAGE_KEYS.EMAIL_HISTORY, DEFAULT_EMAILS)
  );

  const [calendars] = useState<DashboardCalendar[]>(DEFAULT_CALENDARS);

  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    readJson<CalendarEvent[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS)
  );

  const [weather, setWeather] = useState<WeatherState>(() =>
    readJson<WeatherState>(STORAGE_KEYS.WEATHER, DEFAULT_WEATHER)
  );

  const [deviceStats, setDeviceStats] = useState<DeviceStats>({
    batteryLevel: 82,
    isCharging: false,
    storageTotalBytes: 128 * 1024 * 1024 * 1024,
    storageUsedBytes: Math.round(128 * 1024 * 1024 * 1024 * 0.36),
    storageFreeBytes: Math.round(128 * 1024 * 1024 * 1024 * 0.64),
    storageUsedPct: 36,
    ramTotalBytes: 8 * 1024 * 1024 * 1024,
    ramUsedBytes: Math.round(8 * 1024 * 1024 * 1024 * 0.62),
    ramFreeBytes: Math.round(8 * 1024 * 1024 * 1024 * 0.38),
    ramUsedPct: 62,
    temperatureC: 28,
  });

  const [now, setNow] = useState<Date>(() => new Date());
  const [detailSection, setDetailSection] = useState<DetailSection>(null);
  const [activeInspection, setActiveInspection] = useState<ActiveInspectionItem | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Persist changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(permissions));
  }, [permissions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WA_HISTORY, JSON.stringify(whatsappMessages));
  }, [whatsappMessages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EMAIL_HISTORY, JSON.stringify(emails));
  }, [emails]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(weather));
  }, [weather]);

  // Live clock tick (every 15 seconds keeps minute accurate)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Load initial device metrics
  const refreshDeviceMetrics = useCallback(async () => {
    const stats = await readDeviceStats();
    setDeviceStats(stats);
  }, []);

  useEffect(() => {
    void refreshDeviceMetrics();
  }, [refreshDeviceMetrics]);

  // Weather refresh using Open-Meteo if coordinates exist
  const refreshWeatherFromCoords = useCallback(async (latitude: number, longitude: number) => {
    setWeather((prev) => ({ ...prev, isLoading: true }));
    try {
      const fetched = await fetchOpenMeteoWeather(latitude, longitude);
      setWeather({
        val: fetched.val,
        desc: fetched.desc,
        location: fetched.location,
        latitude: fetched.latitude,
        longitude: fetched.longitude,
        isLoading: false,
        lastUpdated: fetched.lastUpdated,
      });
    } catch {
      setWeather((prev) => ({
        ...prev,
        isLoading: false,
      }));
      setStatusNotice('Hava durumu sunucusuna bağlanılamadı, kayıtlı veri korunuyor.');
    }
  }, []);

  // Periodic weather refresh every 30 minutes (matches WeatherWorker PeriodicWorkRequest)
  useEffect(() => {
    if (!permissions.locationEnabled || weather.latitude === null || weather.longitude === null) {
      return;
    }
    const interval = window.setInterval(() => {
      if (weather.latitude !== null && weather.longitude !== null) {
        void refreshWeatherFromCoords(weather.latitude, weather.longitude);
      }
    }, 30 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [permissions.locationEnabled, weather.latitude, weather.longitude, refreshWeatherFromCoords]);

  const requestLocationAndWeather = useCallback(async () => {
    setWeather((prev) => ({
      ...prev,
      isLoading: true,
      location: 'Konum alınıyor…',
    }));
    try {
      const coords = await getBrowserCoordinates();
      setPermissions((prev) => ({ ...prev, locationEnabled: true }));
      await refreshWeatherFromCoords(coords.latitude, coords.longitude);
      setStatusNotice('Konum alındı ve güncel hava durumu güncellendi.');
    } catch {
      // If browser blocks geolocation or user denies, fall back cleanly to clear error message
      setPermissions((prev) => ({ ...prev, locationEnabled: false }));
      setWeather((prev) => ({
        ...prev,
        isLoading: false,
        val: '--',
        desc: 'Konum izni gerekli',
        location: 'Konum alınamadı. Tarayıcı konum iznini açıp tekrar deneyin.',
      }));
      setStatusNotice('Konum izni alınamadı. Hava durumu için tarayıcı konum iznini açın.');
    }
  }, [refreshWeatherFromCoords]);

  const setPresetCityWeather = useCallback(
    async (label: string, latitude: number, longitude: number) => {
      setPermissions((prev) => ({ ...prev, locationEnabled: true }));
      await refreshWeatherFromCoords(latitude, longitude);
      setWeather((prev) => ({
        ...prev,
        location: `${label} (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`,
      }));
      setStatusNotice(`${label} için canlı hava durumu güncellendi.`);
    },
    [refreshWeatherFromCoords]
  );

  const refreshAllWidgets = useCallback(async () => {
    setNow(new Date());
    await refreshDeviceMetrics();
    if (permissions.locationEnabled && weather.latitude !== null && weather.longitude !== null) {
      await refreshWeatherFromCoords(weather.latitude, weather.longitude);
    }
    setStatusNotice('Widget verileri yenilendi.');
  }, [refreshDeviceMetrics, permissions.locationEnabled, weather.latitude, weather.longitude, refreshWeatherFromCoords]);

  const updatePreference = useCallback(
    <K extends keyof WidgetPreferences>(key: K, value: WidgetPreferences[K]) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleVisibility = useCallback((key: keyof WidgetVisibility) => {
    setPreferences((prev) => ({
      ...prev,
      visibility: {
        ...prev.visibility,
        [key]: !prev.visibility[key],
      },
    }));
  }, []);

  const shiftMonthOffset = useCallback((delta: number) => {
    setPreferences((prev) => ({
      ...prev,
      monthOffset: prev.monthOffset + delta,
    }));
  }, []);

  const resetMonthOffset = useCallback(() => {
    setPreferences((prev) => ({ ...prev, monthOffset: 0 }));
  }, []);

  const toggleCalendarSelection = useCallback(
    (calendarId: number) => {
      setPreferences((prev) => {
        const currentIds =
          prev.selectedCalendarIds === null
            ? calendars.map((c) => c.id)
            : prev.selectedCalendarIds;
        const exists = currentIds.includes(calendarId);
        const updated = exists
          ? currentIds.filter((id) => id !== calendarId)
          : [...currentIds, calendarId];
        return {
          ...prev,
          selectedCalendarIds: updated,
        };
      });
    },
    [calendars]
  );

  const selectAllCalendars = useCallback(() => {
    if (!permissions.calendarEnabled) return;
    setPreferences((prev) => ({
      ...prev,
      selectedCalendarIds: calendars.map((c) => c.id),
    }));
  }, [calendars, permissions.calendarEnabled]);

  // Port of WhatsAppNotificationListener.saveNotification with summary filtering & MAX_MESSAGES=15
  const addWhatsAppMessage = useCallback(
    (sender: string, msg: string): { ok: boolean; reason?: string } => {
      if (!permissions.notificationsEnabled || !permissions.whatsappNotificationsEnabled) {
        return { ok: false, reason: 'WhatsApp bildirim erişimi kapalı.' };
      }
      const trimmedSender = sender.trim() || 'WhatsApp';
      const trimmedMsg = msg.trim();
      if (!trimmedMsg) return { ok: false, reason: 'Mesaj boş olamaz.' };
      if (isNotificationSummary(trimmedMsg)) {
        return {
          ok: false,
          reason: 'Özet bildirimler (örn. "3 yeni mesaj") widget kuralı gereği filtrelenir.',
        };
      }
      const time = formatShortTime(new Date());
      const notificationKey = `wa-${Date.now()}`;
      const id = `${notificationKey}:${Date.now()}:${trimmedSender}:${trimmedMsg}`;
      setWhatsappMessages((prev) => {
        if (prev.some((item) => item.id === id)) return prev;
        return [{ id, notificationKey, sender: trimmedSender, msg: trimmedMsg, time }, ...prev].slice(
          0,
          MAX_MESSAGES
        );
      });
      return { ok: true };
    },
    [permissions.notificationsEnabled, permissions.whatsappNotificationsEnabled]
  );

  const removeWhatsAppMessage = useCallback((notificationKey: string) => {
    setWhatsappMessages((prev) =>
      prev.filter((item) => item.notificationKey !== notificationKey)
    );
  }, []);

  // Port of WhatsAppNotificationListener.saveEmailNotification with summary filtering & MAX_EMAILS=10
  const addEmailNotification = useCallback(
    (sender: string, subject: string): { ok: boolean; reason?: string } => {
      if (!permissions.notificationsEnabled || !permissions.gmailNotificationsEnabled) {
        return { ok: false, reason: 'Gmail bildirim erişimi kapalı.' };
      }
      const trimmedSender = sender.trim();
      const trimmedSubject = subject.trim();
      if (!trimmedSender || !trimmedSubject) {
        return { ok: false, reason: 'Gönderici ve konu zorunludur.' };
      }
      if (isEmailSummary(trimmedSender) || isEmailSummary(trimmedSubject)) {
        return {
          ok: false,
          reason: 'Özet e-posta bildirimleri (örn. "4 new messages") filtrelenir.',
        };
      }
      const time = formatShortTime(new Date());
      const notificationKey = `gmail-${Date.now()}`;
      setEmails((prev) =>
        [{ notificationKey, sender: trimmedSender, subject: trimmedSubject, time }, ...prev].slice(
          0,
          MAX_EMAILS
        )
      );
      return { ok: true };
    },
    [permissions.notificationsEnabled, permissions.gmailNotificationsEnabled]
  );

  const removeEmailNotification = useCallback((notificationKey: string) => {
    setEmails((prev) => prev.filter((item) => item.notificationKey !== notificationKey));
  }, []);

  const addCalendarEvent = useCallback(
    (calendarId: number, title: string, timeLabel: string, allDay: boolean) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newEvent: CalendarEvent = {
        id: Date.now(),
        calendarId,
        title: trimmed,
        timeLabel: allDay ? 'Tüm gün' : timeLabel || '12:00',
        allDay,
      };
      setEvents((prev) => [...prev, newEvent]);
    },
    []
  );

  const removeCalendarEvent = useCallback((eventId: number) => {
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
  }, []);

  // Filtered today's events (exact logic from EventsListFactory)
  const visibleEvents = useMemo(() => {
    if (!permissions.calendarEnabled) {
      return [
        {
          id: -1,
          calendarId: -1,
          title: 'Takvim izni gerekli',
          timeLabel: 'Ayarlardan erişim verin',
          allDay: false,
        },
      ];
    }

    const selectedIds =
      preferences.selectedCalendarIds === null
        ? calendars.map((c) => c.id)
        : preferences.selectedCalendarIds;

    if (selectedIds.length === 0) {
      return [
        {
          id: -1,
          calendarId: -1,
          title: preferences.selectedCalendarIds === null ? 'Görünür takvim bulunamadı' : 'Takvim seçilmedi',
          timeLabel: 'Ayarlardan takvim seçin',
          allDay: false,
        },
      ];
    }

    const filtered = events
      .filter((ev) => selectedIds.includes(ev.calendarId))
      .sort((a, b) => {
        if (a.allDay && !b.allDay) return -1;
        if (!a.allDay && b.allDay) return 1;
        return a.timeLabel.localeCompare(b.timeLabel);
      });

    if (filtered.length === 0) {
      return [
        {
          id: -1,
          calendarId: -1,
          title: 'Bugün etkinlik yok',
          timeLabel: '',
          allDay: false,
        },
      ];
    }

    return filtered;
  }, [permissions.calendarEnabled, preferences.selectedCalendarIds, calendars, events]);

  // Visible WhatsApp list (exact logic from WhatsAppListFactory)
  const visibleWhatsApp = useMemo(() => {
    if (!permissions.notificationsEnabled || !permissions.whatsappNotificationsEnabled) {
      return [
        {
          id: 'empty-wa',
          notificationKey: 'empty',
          sender: 'Bildirim erişimi kapalı',
          msg: 'Ayarlardan bildirim erişimini açın...',
          time: '',
        },
      ];
    }
    if (whatsappMessages.length === 0) {
      return [
        {
          id: 'empty-wa',
          notificationKey: 'empty',
          sender: 'Henüz mesaj yok',
          msg: 'Yeni WhatsApp bildirimi bekleniyor...',
          time: '',
        },
      ];
    }
    return whatsappMessages;
  }, [permissions.notificationsEnabled, permissions.whatsappNotificationsEnabled, whatsappMessages]);

  // Visible Emails list (exact logic from EmailsListFactory)
  const visibleEmails = useMemo(() => {
    if (!permissions.notificationsEnabled || !permissions.gmailNotificationsEnabled) {
      return [
        {
          notificationKey: 'empty',
          sender: 'Gmail bildirimi kapalı',
          subject: 'Ayarlardan bildirim erişimini açın',
          time: '',
        },
      ];
    }
    if (emails.length === 0) {
      return [
        {
          notificationKey: 'empty',
          sender: 'Henüz e-posta yok',
          subject: 'Gmail bildirimi bekleniyor',
          time: '',
        },
      ];
    }
    return emails;
  }, [permissions.notificationsEnabled, permissions.gmailNotificationsEnabled, emails]);

  return {
    preferences,
    permissions,
    setPermissions,
    whatsappMessages,
    visibleWhatsApp,
    emails,
    visibleEmails,
    calendars,
    events,
    visibleEvents,
    weather,
    deviceStats,
    now,
    detailSection,
    setDetailSection,
    activeInspection,
    setActiveInspection,
    statusNotice,
    setStatusNotice,
    updatePreference,
    toggleVisibility,
    shiftMonthOffset,
    resetMonthOffset,
    toggleCalendarSelection,
    selectAllCalendars,
    addWhatsAppMessage,
    removeWhatsAppMessage,
    addEmailNotification,
    removeEmailNotification,
    addCalendarEvent,
    removeCalendarEvent,
    requestLocationAndWeather,
    setPresetCityWeather,
    refreshAllWidgets,
  };
}
