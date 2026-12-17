import React, { useState } from 'react';
import { Check, MapPin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  CalendarEvent,
  ClockFormat,
  DashboardCalendar,
  EmailNotification,
  PermissionState,
  TextScheme,
  WeatherState,
  WhatsAppMessage,
  WidgetBackground,
  WidgetPreferences,
  WidgetShape,
  WidgetTheme,
  WidgetVisibility,
} from '../types/widget';
import { ACCENT_PALETTES, TEXT_SCHEME_OPTIONS } from '../utils/widgetColors';

interface SettingsPanelProps {
  preferences: WidgetPreferences;
  permissions: PermissionState;
  whatsappMessages: WhatsAppMessage[];
  emails: EmailNotification[];
  calendars: DashboardCalendar[];
  events: CalendarEvent[];
  weather: WeatherState;
  onUpdatePreference: <K extends keyof WidgetPreferences>(
    key: K,
    value: WidgetPreferences[K]
  ) => void;
  onToggleVisibility: (key: keyof WidgetVisibility) => void;
  onUpdatePermissions: React.Dispatch<React.SetStateAction<PermissionState>>;
  onToggleCalendarSelection: (calendarId: number) => void;
  onSelectAllCalendars: () => void;
  onAddWhatsApp: (sender: string, msg: string) => { ok: boolean; reason?: string };
  onRemoveWhatsApp: (notificationKey: string) => void;
  onAddEmail: (sender: string, subject: string) => { ok: boolean; reason?: string };
  onRemoveEmail: (notificationKey: string) => void;
  onAddEvent: (calendarId: number, title: string, timeLabel: string, allDay: boolean) => void;
  onRemoveEvent: (eventId: number) => void;
  onRequestLocation: () => void;
  onSelectCity: (label: string, lat: number, lon: number) => void;
  onRefreshAll: () => void;
}

const VISIBILITY_ITEMS: { label: string; key: keyof WidgetVisibility }[] = [
  { label: 'Pil seviyesi', key: 'battery' },
  { label: 'Depolama', key: 'storage' },
  { label: 'RAM', key: 'ram' },
  { label: 'Cihaz sıcaklığı', key: 'temperature' },
  { label: 'Hava durumu', key: 'weather' },
  { label: 'Takvim', key: 'calendar' },
  { label: 'Saat ve tarih', key: 'clock' },
  { label: 'WhatsApp bildirimleri', key: 'whatsapp' },
  { label: 'Gmail bildirimleri', key: 'emails' },
  { label: 'Bugünün etkinlikleri', key: 'events' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  preferences,
  permissions,
  whatsappMessages,
  emails,
  calendars,
  events,
  weather,
  onUpdatePreference,
  onToggleVisibility,
  onUpdatePermissions,
  onToggleCalendarSelection,
  onSelectAllCalendars,
  onAddWhatsApp,
  onRemoveWhatsApp,
  onAddEmail,
  onRemoveEmail,
  onAddEvent,
  onRemoveEvent,
  onRequestLocation,
  onSelectCity,
  onRefreshAll,
}) => {
  const [waSender, setWaSender] = useState('');
  const [waMsg, setWaMsg] = useState('');
  const [waError, setWaError] = useState<string | null>(null);

  const [mailSender, setMailSender] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailError, setMailError] = useState<string | null>(null);

  const [evTitle, setEvTitle] = useState('');
  const [evTime, setEvTime] = useState('15:00');
  const [evAllDay, setEvAllDay] = useState(false);
  const [evCalendarId, setEvCalendarId] = useState<number>(calendars[0]?.id ?? 1);

  const activePalette =
    ACCENT_PALETTES.find((p) => p.key === preferences.accent) ?? ACCENT_PALETTES[0];

  const handleAddWa = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddWhatsApp(waSender, waMsg);
    if (!res.ok) {
      setWaError(res.reason ?? 'Mesaj eklenemedi.');
    } else {
      setWaError(null);
      setWaSender('');
      setWaMsg('');
    }
  };

  const handleAddMail = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddEmail(mailSender, mailSubject);
    if (!res.ok) {
      setMailError(res.reason ?? 'E-posta eklenemedi.');
    } else {
      setMailError(null);
      setMailSender('');
      setMailSubject('');
    }
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    onAddEvent(evCalendarId, evTitle, evTime, evAllDay);
    setEvTitle('');
  };

  return (
    <div className="space-y-5">
      {/* 1. GÖRÜNÜM */}
      <section
        id="gorunum"
        className="bg-white border border-slate-200 rounded-xl p-6 scroll-mt-20"
      >
        <h2 className="text-lg font-bold text-[#192234]">Görünüm</h2>
        <p className="text-xs text-[#68717F] mt-1">
          Seçimler kaydedilir ve önizlemedeki widget&apos;a anında uygulanır.
        </p>

        {/* Vurgu rengi */}
        <div className="mt-5">
          <div className="text-sm font-semibold text-[#2D3644] mb-2.5">Vurgu rengi</div>
          <div className="flex flex-wrap items-center gap-3">
            {ACCENT_PALETTES.map((palette) => {
              const selected = palette.key === preferences.accent;
              return (
                <button
                  key={palette.key}
                  type="button"
                  onClick={() => onUpdatePreference('accent', palette.key)}
                  aria-label={palette.label}
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white transition-transform hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ backgroundColor: palette.hex }}
                >
                  {selected && <Check className="w-5 h-5 stroke-[2.5]" />}
                </button>
              );
            })}
            <span className="text-sm font-semibold text-[#414A58] ml-1">
              {activePalette.label}
            </span>
          </div>
        </div>

        {/* Yazı renk şeması */}
        <div className="mt-5">
          <div className="text-sm font-semibold text-[#2D3644] mb-2">Yazı renk şeması</div>
          <div className="flex flex-wrap gap-2">
            {TEXT_SCHEME_OPTIONS.map((opt) => {
              const active = preferences.textScheme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdatePreference('textScheme', opt.value as TextScheme)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#192234] text-white border-[#192234]'
                      : 'bg-[#F4F6FA] text-[#414A58] border-slate-200 hover:bg-slate-200/70'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Widget teması & Köşe şekli */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div>
            <div className="text-sm font-semibold text-[#2D3644] mb-2">Widget teması</div>
            <div className="inline-flex p-1 bg-[#F4F6FA] border border-slate-200 rounded-lg">
              {(
                [
                  { label: 'Açık', value: 'light' },
                  { label: 'Koyu', value: 'dark' },
                ] as { label: string; value: WidgetTheme }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdatePreference('theme', opt.value)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    preferences.theme === opt.value
                      ? 'bg-white text-[#192234] shadow-sm'
                      : 'text-[#5B6575] hover:text-[#192234]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-[#2D3644] mb-2">Köşe şekli</div>
            <div className="inline-flex p-1 bg-[#F4F6FA] border border-slate-200 rounded-lg">
              {(
                [
                  { label: 'Yuvarlak', value: 'rounded' },
                  { label: 'Kare', value: 'square' },
                ] as { label: string; value: WidgetShape }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdatePreference('shape', opt.value)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    preferences.shape === opt.value
                      ? 'bg-white text-[#192234] shadow-sm'
                      : 'text-[#5B6575] hover:text-[#192234]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Arka plan */}
        <div className="mt-5">
          <div className="text-sm font-semibold text-[#2D3644] mb-2">Arka plan</div>
          <div className="inline-flex p-1 bg-[#F4F6FA] border border-slate-200 rounded-lg">
            {(
              [
                { label: 'Normal', value: 'normal' },
                { label: 'Cam efekti', value: 'glass' },
                { label: 'Şeffaf', value: 'transparent' },
              ] as { label: string; value: WidgetBackground }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePreference('background', opt.value)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  preferences.background === opt.value
                    ? 'bg-white text-[#192234] shadow-sm'
                    : 'text-[#5B6575] hover:text-[#192234]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#68717F] mt-1.5">
            Cam efekti, arka planı hafifçe gösteren yarı saydam bir yüzey kullanır.
          </p>
        </div>
      </section>

      {/* 2. WİDGET BÖLÜMLERİ & SAAT BİÇİMİ */}
      <section
        id="bolumler"
        className="bg-white border border-slate-200 rounded-xl p-6 scroll-mt-20"
      >
        <h2 className="text-lg font-bold text-[#192234]">Widget bölümleri</h2>
        <p className="text-xs text-[#68717F] mt-1">
          İhtiyacın olmayan alanları gizleyerek widget&apos;ı sadeleştir.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
          {VISIBILITY_ITEMS.map((item) => {
            const checked = preferences.visibility[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#F4F6FA] border border-slate-200/70 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleVisibility(item.key)}
                  className="w-4 h-4 rounded accent-[#2962FF] cursor-pointer"
                />
                <span className="text-sm font-medium text-[#192234]">{item.label}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <h3 className="text-base font-bold text-[#192234]">Saat biçimi</h3>
          <p className="text-xs text-[#68717F] mt-0.5">
            Widget saatinin gösterim biçimini seç.
          </p>
          <div className="inline-flex p-1 bg-[#F4F6FA] border border-slate-200 rounded-lg mt-3">
            {(
              [
                { label: 'Cihaz ayarı', value: 'system' },
                { label: '24 saat', value: '24h' },
                { label: '12 saat', value: '12h' },
              ] as { label: string; value: ClockFormat }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePreference('clockFormat', opt.value)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  preferences.clockFormat === opt.value
                    ? 'bg-white text-[#192234] shadow-sm'
                    : 'text-[#5B6575] hover:text-[#192234]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WİDGET VERİLERİ VE İZİNLER */}
      <section
        id="veriler"
        className="bg-white border border-slate-200 rounded-xl p-6 scroll-mt-20 space-y-6"
      >
        <div>
          <h2 className="text-lg font-bold text-[#192234]">Widget verileri</h2>
          <p className="text-xs text-[#68717F] mt-1">
            WhatsApp mesajlarıyla Gmail gönderici/konu bilgileri tarayıcında saklanır; e-posta
            içeriği okunmaz veya dışarı gönderilmez.
          </p>
        </div>

        {/* Bildirim Erişimi */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#192234]">
                {permissions.notificationsEnabled
                  ? 'Bildirim erişimi açık'
                  : 'Bildirim erişimi kapalı'}
              </div>
              <div className="text-xs text-[#5B6575] mt-0.5">
                {permissions.notificationsEnabled
                  ? "WhatsApp mesajları ve Gmail bildirimleri widget'ta görünür."
                  : 'WhatsApp ve Gmail bildirimlerini göstermek için bildirim erişimini açın.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdatePermissions((prev) => ({
                  ...prev,
                  notificationsEnabled: !prev.notificationsEnabled,
                }))
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                permissions.notificationsEnabled
                  ? 'bg-[#F4F6FA] text-[#192234] border border-slate-200 hover:bg-slate-200/70'
                  : 'bg-[#2962FF] text-white hover:bg-blue-700'
              }`}
            >
              {permissions.notificationsEnabled
                ? 'Bildirim erişimini kapat'
                : 'Bildirim erişimini aç'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#414A58] cursor-pointer">
              <input
                type="checkbox"
                checked={permissions.whatsappNotificationsEnabled}
                onChange={() =>
                  onUpdatePermissions((prev) => ({
                    ...prev,
                    whatsappNotificationsEnabled: !prev.whatsappNotificationsEnabled,
                  }))
                }
                className="w-4 h-4 accent-[#2962FF]"
              />
              WhatsApp bildirimlerini yakala
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#414A58] cursor-pointer">
              <input
                type="checkbox"
                checked={permissions.gmailNotificationsEnabled}
                onChange={() =>
                  onUpdatePermissions((prev) => ({
                    ...prev,
                    gmailNotificationsEnabled: !prev.gmailNotificationsEnabled,
                  }))
                }
                className="w-4 h-4 accent-[#2962FF]"
              />
              Gmail bildirimlerini yakala
            </label>
          </div>

          {/* WhatsApp & Gmail local feed manager */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* WhatsApp Manager */}
            <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80 space-y-3">
              <div className="text-xs font-bold text-[#192234]">
                WhatsApp Mesajları ({whatsappMessages.length}/15)
              </div>
              <form onSubmit={handleAddWa} className="space-y-2">
                <input
                  type="text"
                  value={waSender}
                  onChange={(e) => setWaSender(e.target.value)}
                  placeholder="Gönderici (örn. Zeynep)"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={waMsg}
                    onChange={(e) => setWaMsg(e.target.value)}
                    placeholder="Mesaj metni..."
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-md inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ekle
                  </button>
                </div>
                {waError && <p className="text-xs text-red-600">{waError}</p>}
              </form>
              <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                {whatsappMessages.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200/70"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#192234]">{m.sender}: </span>
                      <span className="text-[#5B6575] truncate">{m.msg}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveWhatsApp(m.notificationKey)}
                      aria-label="Mesajı sil"
                      className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Gmail Manager */}
            <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80 space-y-3">
              <div className="text-xs font-bold text-[#192234]">
                Gmail Bildirimleri ({emails.length}/10)
              </div>
              <form onSubmit={handleAddMail} className="space-y-2">
                <input
                  type="text"
                  value={mailSender}
                  onChange={(e) => setMailSender(e.target.value)}
                  placeholder="Gönderici (örn. Ekip Lideri)"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mailSubject}
                    onChange={(e) => setMailSubject(e.target.value)}
                    placeholder="Konu satırı..."
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-md inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ekle
                  </button>
                </div>
                {mailError && <p className="text-xs text-red-600">{mailError}</p>}
              </form>
              <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                {emails.map((mail) => (
                  <div
                    key={mail.notificationKey}
                    className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200/70"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#192234]">{mail.sender} · </span>
                      <span className="text-[#5B6575] truncate">{mail.subject}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveEmail(mail.notificationKey)}
                      aria-label="E-postayı sil"
                      className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Takvim Erişimi ve Takvim Seçimi */}
        <div className="pt-5 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#192234]">
                {permissions.calendarEnabled
                  ? 'Takvim erişimi açık'
                  : 'Etkinlikleri göstermek için takvim izni gerekiyor'}
              </div>
              <p className="text-xs text-[#5B6575] mt-0.5">
                Bir veya daha fazla takvim seç. Hiç seçim yapılmadıysa tüm görünür takvimler
                kullanılır.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdatePermissions((prev) => ({
                  ...prev,
                  calendarEnabled: !prev.calendarEnabled,
                }))
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                permissions.calendarEnabled
                  ? 'bg-[#F4F6FA] text-[#192234] border border-slate-200 hover:bg-slate-200/70'
                  : 'bg-[#2962FF] text-white hover:bg-blue-700'
              }`}
            >
              {permissions.calendarEnabled ? 'Takvim erişimini kapat' : 'Takvim erişimini ver'}
            </button>
          </div>

          {permissions.calendarEnabled ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {calendars.map((cal) => {
                    const isChecked =
                      preferences.selectedCalendarIds === null ||
                      preferences.selectedCalendarIds.includes(cal.id);
                    return (
                      <label
                        key={cal.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F4F6FA] border border-slate-200 text-xs font-medium text-[#192234] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleCalendarSelection(cal.id)}
                          className="w-3.5 h-3.5 accent-[#2962FF]"
                        />
                        <span>
                          {cal.name} ({cal.accountName})
                        </span>
                      </label>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={onSelectAllCalendars}
                  className="px-3 py-1.5 text-xs font-semibold text-[#2962FF] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                >
                  Tüm takvimleri seç
                </button>
              </div>

              {/* Add / manage today's events */}
              <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80 space-y-3">
                <div className="text-xs font-bold text-[#192234]">Bugünün Etkinlikleri</div>
                <form onSubmit={handleAddEvent} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="Etkinlik başlığı..."
                    className="sm:col-span-4 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                  />
                  <select
                    value={evCalendarId}
                    onChange={(e) => setEvCalendarId(Number(e.target.value))}
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#2962FF]"
                  >
                    {calendars.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={evTime}
                    disabled={evAllDay}
                    onChange={(e) => setEvTime(e.target.value)}
                    className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md disabled:opacity-50"
                  />
                  <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs text-[#414A58] cursor-pointer px-1">
                    <input
                      type="checkbox"
                      checked={evAllDay}
                      onChange={(e) => setEvAllDay(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[#2962FF]"
                    />
                    Tüm gün
                  </label>
                  <button
                    type="submit"
                    className="sm:col-span-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-md cursor-pointer"
                  >
                    Ekle
                  </button>
                </form>

                <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200/70"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-mono-tabular text-[#5B6575]">{ev.timeLabel}</span>
                        <span className="font-semibold text-[#192234] truncate">{ev.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveEvent(ev.id)}
                        aria-label="Etkinliği sil"
                        className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5B6575]">
              Takvimleri seçmek için önce takvim erişimini ver.
            </p>
          )}
        </div>

        {/* Konum ve Hava Durumu */}
        <div className="pt-5 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#192234]">
                {permissions.locationEnabled
                  ? `Konum izni açık · ${weather.location}`
                  : 'Yerel hava durumu için konum izni gerekli'}
              </div>
              <p className="text-xs text-[#5B6575] mt-0.5">
                Open-Meteo API üzerinden gerçek zamanlı sıcaklık ve hava durumu çekilir.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestLocation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2962FF] hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              Konum izni ver
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#5B6575]">Hızlı şehir seçimi:</span>
            {[
              { label: 'İstanbul', lat: 41.0082, lon: 28.9784 },
              { label: 'Ankara', lat: 39.9334, lon: 32.8597 },
              { label: 'İzmir', lat: 38.4237, lon: 27.1428 },
            ].map((city) => (
              <button
                key={city.label}
                type="button"
                onClick={() => onSelectCity(city.label, city.lat, city.lon)}
                className="px-3 py-1.5 text-xs font-medium text-[#192234] bg-[#F4F6FA] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {city.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. REHBER VE YENİLEME */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#192234]">Widget Etkileşim Rehberi</h3>
          <p className="text-xs text-[#68717F] mt-1">
            Widget üzerindeki Depolama, RAM, Sıcaklık ve Hava Durumu alanlarına tıklayarak ayrıntı
            ekranlarını açabilirsin.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Widget&apos;ı şimdi yenile
        </button>
      </section>
    </div>
  );
};
