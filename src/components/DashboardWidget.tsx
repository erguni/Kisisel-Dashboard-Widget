import React from 'react';
import {
  ActiveInspectionItem,
  BackdropPreset,
  CalendarEvent,
  DetailSection,
  DeviceStats,
  EmailNotification,
  WeatherState,
  WhatsAppMessage,
  WidgetPreferences,
  WidgetSizePreset,
} from '../types/widget';
import {
  getAccentColor,
  getPrimaryTextColor,
  getSecondaryTextColor,
  getWidgetSurfaceStyle,
} from '../utils/widgetColors';
import {
  TURKISH_WEEKDAYS,
  buildMonthCalendarGrid,
  formatWidgetClock,
  formatWidgetDate,
} from '../utils/widgetHelpers';

interface DashboardWidgetProps {
  preferences: WidgetPreferences;
  deviceStats: DeviceStats;
  weather: WeatherState;
  whatsappMessages: WhatsAppMessage[];
  emails: EmailNotification[];
  events: CalendarEvent[];
  now: Date;
  sizePreset: WidgetSizePreset;
  backdrop: BackdropPreset;
  onOpenDetail: (section: DetailSection) => void;
  onShiftMonth: (delta: number) => void;
  onResetMonth: () => void;
  onInspect: (item: ActiveInspectionItem) => void;
}

const BACKDROP_STYLES: Record<BackdropPreset, string> = {
  neutral: 'linear-gradient(135deg, #DDE3EC 0%, #EDF1F7 50%, #D8E0EC 100%)',
  sky: 'linear-gradient(145deg, #1E3A8A 0%, #3B82F6 48%, #93C5FD 100%)',
  slate: 'linear-gradient(145deg, #0F172A 0%, #1E293B 55%, #334155 100%)',
  forest: 'linear-gradient(145deg, #064E3B 0%, #047857 52%, #6EE7B7 100%)',
};

const WIDTH_BY_PRESET: Record<WidgetSizePreset, string> = {
  compact: 'max-w-[340px]',
  standard: 'max-w-[420px]',
  wide: 'max-w-[500px]',
};

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  preferences,
  deviceStats,
  weather,
  whatsappMessages,
  emails,
  events,
  now,
  sizePreset,
  backdrop,
  onOpenDetail,
  onShiftMonth,
  onResetMonth,
  onInspect,
}) => {
  const isDark = preferences.theme === 'dark';
  const accentColor = getAccentColor(preferences.accent);
  const primaryColor = getPrimaryTextColor(isDark, preferences.textScheme);
  const secondaryColor = getSecondaryTextColor(isDark, preferences.textScheme);
  const surfaceStyle = getWidgetSurfaceStyle(
    preferences.theme,
    preferences.shape,
    preferences.background
  );

  const scaleFactor = sizePreset === 'compact' ? 0.9 : sizePreset === 'wide' ? 1.08 : 1;
  const { visibility } = preferences;
  const hasTopStats =
    visibility.storage || visibility.ram || visibility.temperature || visibility.weather;

  const calendarGrid = buildMonthCalendarGrid(preferences.monthOffset, now);
  const clockText = formatWidgetClock(now, preferences.clockFormat);
  const dateText = formatWidgetDate(now);

  return (
    <div
      className="w-full rounded-2xl p-5 sm:p-7 flex items-center justify-center transition-colors duration-200"
      style={{ background: BACKDROP_STYLES[backdrop] }}
    >
      <div
        className={`w-full ${WIDTH_BY_PRESET[sizePreset]} transition-all duration-200 select-none shadow-[0_18px_45px_rgba(15,23,42,0.16)]`}
        style={{
          ...surfaceStyle,
          padding: `${Math.round(12 * scaleFactor)}px`,
          minHeight: sizePreset === 'compact' ? '400px' : sizePreset === 'wide' ? '480px' : '440px',
          display: 'flex',
          flexDirection: 'column',
        }}
        role="region"
        aria-label="Kişisel Dashboard Widget Önizlemesi"
      >
        {/* TOP BAR: Pil */}
        {visibility.battery && (
          <div className="flex items-center justify-end mb-0.5">
            <span
              className="font-bold tabular-nums tracking-tight"
              style={{ color: primaryColor, fontSize: `${12 * scaleFactor}px` }}
            >
              🔋 %{deviceStats.batteryLevel}
              {deviceStats.isCharging ? ' ⚡' : ''}
            </span>
          </div>
        )}

        {/* TOP STATS BAR: Depolama, RAM, Sıcaklık, Hava Durumu */}
        {hasTopStats && (
          <div className="grid grid-cols-4 gap-1 mt-0.5 mb-2.5">
            {visibility.storage && (
              <button
                type="button"
                onClick={() => onOpenDetail('storage')}
                title="Depolama ayrıntılarını aç"
                className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  className="font-bold tabular-nums leading-tight"
                  style={{ color: primaryColor, fontSize: `${17 * scaleFactor}px` }}
                >
                  {deviceStats.storageUsedPct}%
                </span>
                <span
                  className="leading-tight mt-0.5"
                  style={{ color: primaryColor, fontSize: `${11 * scaleFactor}px` }}
                >
                  Depolama
                </span>
              </button>
            )}

            {visibility.ram && (
              <button
                type="button"
                onClick={() => onOpenDetail('ram')}
                title="RAM optimizasyonu ayrıntılarını aç"
                className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  className="font-bold tabular-nums leading-tight"
                  style={{ color: primaryColor, fontSize: `${17 * scaleFactor}px` }}
                >
                  {deviceStats.ramUsedPct}%
                </span>
                <span
                  className="leading-tight mt-0.5"
                  style={{ color: primaryColor, fontSize: `${11 * scaleFactor}px` }}
                >
                  RAM
                </span>
              </button>
            )}

            {visibility.temperature && (
              <button
                type="button"
                onClick={() => onOpenDetail('ram')}
                title="Cihaz sıcaklığı ve bellek ayrıntılarını aç"
                className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  className="font-bold tabular-nums leading-tight"
                  style={{ color: primaryColor, fontSize: `${17 * scaleFactor}px` }}
                >
                  {deviceStats.temperatureC}°C
                </span>
                <span
                  className="leading-tight mt-0.5"
                  style={{ color: primaryColor, fontSize: `${11 * scaleFactor}px` }}
                >
                  Sıcaklık
                </span>
              </button>
            )}

            {visibility.weather && (
              <button
                type="button"
                onClick={() => onOpenDetail('weather')}
                title="Hava durumu ayrıntılarını aç"
                className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  className="font-bold tabular-nums leading-tight whitespace-nowrap"
                  style={{ color: primaryColor, fontSize: `${16 * scaleFactor}px` }}
                >
                  {weather.isLoading ? '...' : weather.val}
                </span>
                <span
                  className="leading-tight mt-0.5 truncate max-w-full px-0.5"
                  style={{ color: secondaryColor, fontSize: `${11 * scaleFactor}px` }}
                >
                  {weather.desc}
                </span>
              </button>
            )}
          </div>
        )}

        {/* BOTTOM SPLIT: Sol (Takvim + Saat + WhatsApp + E-Posta) | Sağ (Etkinlikler) */}
        <div className="flex-1 grid grid-cols-12 gap-2 min-h-0">
          {/* SOL SÜTUN (~0.9 / 2 weight -> 6 cols) */}
          <div className="col-span-6 flex flex-col min-h-0 pr-0.5">
            {/* Takvim Ay Izgarası */}
            {visibility.calendar && (
              <div className="mb-1">
                <div className="flex items-center justify-between h-8">
                  <button
                    type="button"
                    onClick={() => onShiftMonth(-1)}
                    aria-label="Önceki ay"
                    className="w-6 h-8 flex items-center justify-start font-bold cursor-pointer hover:opacity-75 transition-opacity"
                    style={{ color: accentColor, fontSize: `${13 * scaleFactor}px` }}
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (preferences.monthOffset !== 0) {
                        onResetMonth();
                      } else {
                        onInspect({
                          type: 'calendar',
                          title: calendarGrid.monthTitle,
                          subtitle: 'Takvim görünümü açık. Ay değiştirmek için okları kullanabilirsiniz.',
                          meta: `${events.filter((e) => e.id > 0).length} bugünkü etkinlik`,
                        });
                      }
                    }}
                    title={preferences.monthOffset !== 0 ? 'Bu aya dön' : calendarGrid.monthTitle}
                    className="flex-1 text-center font-bold truncate cursor-pointer hover:opacity-80"
                    style={{ color: accentColor, fontSize: `${12 * scaleFactor}px` }}
                  >
                    {calendarGrid.monthTitle}
                  </button>
                  <button
                    type="button"
                    onClick={() => onShiftMonth(1)}
                    aria-label="Sonraki ay"
                    className="w-6 h-8 flex items-center justify-end font-bold cursor-pointer hover:opacity-75 transition-opacity"
                    style={{ color: accentColor, fontSize: `${13 * scaleFactor}px` }}
                  >
                    ▶
                  </button>
                </div>

                {/* Weekday row */}
                <div className="grid grid-cols-7 mt-0.5">
                  {TURKISH_WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="text-center font-medium leading-5"
                      style={{ color: secondaryColor, fontSize: `${10.5 * scaleFactor}px` }}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Month day rows */}
                <div className="space-y-0.5 mt-0.5">
                  {calendarGrid.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-cols-7">
                      {week.map((dayNum, dIdx) => {
                        const isToday = dayNum !== null && dayNum === calendarGrid.todayDay;
                        return (
                          <div
                            key={dIdx}
                            className="text-center tabular-nums leading-5"
                            style={{
                              color: isToday ? accentColor : primaryColor,
                              fontWeight: isToday ? 700 : 400,
                              fontSize: `${11 * scaleFactor}px`,
                            }}
                          >
                            {dayNum ?? ''}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Saat ve Tarih */}
            {visibility.clock && (
              <button
                type="button"
                onClick={() =>
                  onInspect({
                    type: 'clock',
                    title: clockText,
                    subtitle: dateText,
                    meta:
                      preferences.clockFormat === '12h'
                        ? '12 saat biçimi'
                        : preferences.clockFormat === '24h'
                          ? '24 saat biçimi'
                          : 'Cihaz ayarı',
                  })
                }
                className="w-full text-center py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div
                  className="font-bold tabular-nums leading-none tracking-tight"
                  style={{ color: primaryColor, fontSize: `${36 * scaleFactor}px` }}
                >
                  {clockText}
                </div>
                <div
                  className="font-bold mt-1 leading-tight truncate"
                  style={{ color: accentColor, fontSize: `${11.5 * scaleFactor}px` }}
                >
                  {dateText}
                </div>
              </button>
            )}

            {/* Kaydırılabilir WhatsApp Mesaj Listesi */}
            {visibility.whatsapp && (
              <div className="flex-1 min-h-[76px] max-h-[140px] overflow-y-auto widget-scroll mt-1 pr-1 space-y-1">
                {whatsappMessages.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onInspect({
                        type: 'whatsapp',
                        title: item.sender,
                        subtitle: item.msg,
                        meta: item.time ? `WhatsApp · ${item.time}` : 'WhatsApp',
                      })
                    }
                    className="w-full text-left py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-bold truncate"
                        style={{ color: primaryColor, fontSize: `${10.5 * scaleFactor}px` }}
                      >
                        {item.sender}
                      </span>
                      {item.time && (
                        <span
                          className="shrink-0 tabular-nums"
                          style={{ color: secondaryColor, fontSize: `${9.5 * scaleFactor}px` }}
                        >
                          {item.time}
                        </span>
                      )}
                    </div>
                    <div
                      className="line-clamp-2 leading-tight"
                      style={{ color: secondaryColor, fontSize: `${9.5 * scaleFactor}px` }}
                    >
                      {item.msg}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* E-POSTA Başlığı ve Listesi */}
            {visibility.emails && (
              <div className="mt-1.5 flex flex-col min-h-[64px] max-h-[110px]">
                <div
                  className="font-bold tracking-wide mb-0.5"
                  style={{ color: accentColor, fontSize: `${10 * scaleFactor}px` }}
                >
                  E-POSTA
                </div>
                <div className="flex-1 overflow-y-auto widget-scroll pr-1 space-y-1">
                  {emails.map((mail) => (
                    <button
                      key={mail.notificationKey}
                      type="button"
                      onClick={() =>
                        onInspect({
                          type: 'email',
                          title: mail.sender,
                          subtitle: mail.subject,
                          meta: mail.time ? `Gmail · ${mail.time}` : 'Gmail',
                        })
                      }
                      className="w-full text-left py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer block"
                    >
                      <div
                        className="font-bold truncate leading-tight"
                        style={{ color: primaryColor, fontSize: `${10 * scaleFactor}px` }}
                      >
                        {mail.sender}
                      </div>
                      <div
                        className="truncate leading-tight"
                        style={{ color: secondaryColor, fontSize: `${9.5 * scaleFactor}px` }}
                      >
                        {mail.subject}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SAĞ SÜTUN: BUGÜNÜN ETKİNLİKLERİ (~1.1 / 2 weight -> 6 cols) */}
          {visibility.events && (
            <div className="col-span-6 flex flex-col min-h-0 pl-1">
              <button
                type="button"
                onClick={() =>
                  onInspect({
                    type: 'calendar',
                    title: 'Bugünün Etkinlikleri',
                    subtitle: `${events.filter((e) => e.id > 0).length} etkinlik listeleniyor.`,
                    meta: 'Takvim özeti',
                  })
                }
                className="text-left font-bold tracking-wide mb-1 cursor-pointer hover:opacity-80"
                style={{ color: accentColor, fontSize: `${11 * scaleFactor}px` }}
              >
                BUGÜNÜN ETKİNLİKLERİ
              </button>
              <div className="flex-1 overflow-y-auto widget-scroll pr-1 space-y-1.5">
                {events.map((ev, idx) => (
                  <button
                    key={`${ev.id}-${idx}`}
                    type="button"
                    onClick={() =>
                      onInspect({
                        type: 'event',
                        title: ev.title,
                        subtitle: ev.timeLabel || 'Bugün',
                        meta: ev.id > 0 ? 'Takvim Etkinliği' : 'Takvim Durumu',
                      })
                    }
                    className="w-full text-left flex items-stretch gap-1.5 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span
                      className="w-[3px] shrink-0 rounded-full"
                      style={{ backgroundColor: accentColor }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className="font-bold truncate leading-tight"
                        style={{ color: primaryColor, fontSize: `${10.5 * scaleFactor}px` }}
                      >
                        {ev.title}
                      </div>
                      {ev.timeLabel && (
                        <div
                          className="leading-tight mt-0.5 tabular-nums"
                          style={{ color: secondaryColor, fontSize: `${9.5 * scaleFactor}px` }}
                        >
                          {ev.timeLabel}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
