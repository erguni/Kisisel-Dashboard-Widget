import { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { DashboardWidget } from './components/DashboardWidget';
import { DetailView } from './components/DetailView';
import { SettingsPanel } from './components/SettingsPanel';
import { useDashboardStore } from './hooks/useDashboardStore';
import { BackdropPreset, WidgetSizePreset } from './types/widget';

export function App() {
  const {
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
  } = useDashboardStore();

  const [sizePreset, setSizePreset] = useState<WidgetSizePreset>('standard');
  const [backdrop, setBackdrop] = useState<BackdropPreset>('neutral');

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#192234]">
      {/* Top Bar (3 zones: Brand Wordmark | 4 Nav Links | 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#onizleme"
            onClick={(e) => {
              e.preventDefault();
              setDetailSection(null);
            }}
            className="text-lg font-bold tracking-tight text-[#192234] whitespace-nowrap shrink-0"
          >
            Kişisel Dashboard
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B6575]">
            <a
              href="#onizleme"
              onClick={() => setDetailSection(null)}
              className="hover:text-[#192234] transition-colors whitespace-nowrap shrink-0"
            >
              Önizleme
            </a>
            <a
              href="#gorunum"
              onClick={() => setDetailSection(null)}
              className="hover:text-[#192234] transition-colors whitespace-nowrap shrink-0"
            >
              Görünüm
            </a>
            <a
              href="#bolumler"
              onClick={() => setDetailSection(null)}
              className="hover:text-[#192234] transition-colors whitespace-nowrap shrink-0"
            >
              Bölümler
            </a>
            <a
              href="#veriler"
              onClick={() => setDetailSection(null)}
              className="hover:text-[#192234] transition-colors whitespace-nowrap shrink-0"
            >
              Veri ve İzinler
            </a>
          </nav>

          <button
            type="button"
            onClick={() => void refreshAllWidgets()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Widget&apos;ı Yenile
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#192234] tracking-tight">
              Kişisel Dashboard
            </h1>
            <p className="text-sm text-[#5B6575] mt-1">
              Widget&apos;ını kendine göre düzenle ve gerekli erişimleri buradan yönet.
            </p>
          </div>
          {statusNotice && (
            <div className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#192234] bg-white border border-slate-200 rounded-lg">
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                aria-label="Bildirimi kapat"
                className="text-slate-400 hover:text-[#192234] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Sticky Interactive Widget Preview */}
          <aside id="onizleme" className="lg:col-span-5 lg:sticky lg:top-20 space-y-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#192234]">Canlı Widget Önizlemesi</span>
                <div className="flex items-center gap-2">
                  {/* Size Preset */}
                  <div className="inline-flex p-0.5 bg-[#F4F6FA] border border-slate-200 rounded-lg">
                    {(
                      [
                        { label: 'Kompakt', value: 'compact' },
                        { label: 'Standart', value: 'standard' },
                        { label: 'Geniş', value: 'wide' },
                      ] as { label: string; value: WidgetSizePreset }[]
                    ).map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setSizePreset(s.value)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                          sizePreset === s.value
                            ? 'bg-white text-[#192234] shadow-sm'
                            : 'text-[#5B6575] hover:text-[#192234]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <DashboardWidget
                preferences={preferences}
                deviceStats={deviceStats}
                weather={weather}
                whatsappMessages={visibleWhatsApp}
                emails={visibleEmails}
                events={visibleEvents}
                now={now}
                sizePreset={sizePreset}
                backdrop={backdrop}
                onOpenDetail={(section) => setDetailSection(section)}
                onShiftMonth={shiftMonthOffset}
                onResetMonth={resetMonthOffset}
                onInspect={(item) => setActiveInspection(item)}
              />

              {/* Wallpaper Backdrop Selector for Glass / Transparent testing */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[#5B6575]">Arka plan duvar kağıdı:</span>
                <div className="inline-flex p-0.5 bg-[#F4F6FA] border border-slate-200 rounded-lg">
                  {(
                    [
                      { label: 'Nötr', value: 'neutral' },
                      { label: 'Gökyüzü', value: 'sky' },
                      { label: 'Gece', value: 'slate' },
                      { label: 'Doğa', value: 'forest' },
                    ] as { label: string; value: BackdropPreset }[]
                  ).map((bg) => (
                    <button
                      key={bg.value}
                      type="button"
                      onClick={() => setBackdrop(bg.value)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                        backdrop === bg.value
                          ? 'bg-white text-[#192234] shadow-sm'
                          : 'text-[#5B6575] hover:text-[#192234]'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Detail Screen OR Settings Panel */}
          <div className="lg:col-span-7">
            {detailSection ? (
              <DetailView
                section={detailSection}
                deviceStats={deviceStats}
                weather={weather}
                onBack={() => setDetailSection(null)}
                onRefreshAll={() => void refreshAllWidgets()}
                onRequestLocation={() => void requestLocationAndWeather()}
                onSelectCity={(label, lat, lon) => void setPresetCityWeather(label, lat, lon)}
              />
            ) : (
              <SettingsPanel
                preferences={preferences}
                permissions={permissions}
                whatsappMessages={whatsappMessages}
                emails={emails}
                calendars={calendars}
                events={events}
                weather={weather}
                onUpdatePreference={updatePreference}
                onToggleVisibility={toggleVisibility}
                onUpdatePermissions={setPermissions}
                onToggleCalendarSelection={toggleCalendarSelection}
                onSelectAllCalendars={selectAllCalendars}
                onAddWhatsApp={addWhatsAppMessage}
                onRemoveWhatsApp={removeWhatsAppMessage}
                onAddEmail={addEmailNotification}
                onRemoveEmail={removeEmailNotification}
                onAddEvent={addCalendarEvent}
                onRemoveEvent={removeCalendarEvent}
                onRequestLocation={() => void requestLocationAndWeather()}
                onSelectCity={(label, lat, lon) => void setPresetCityWeather(label, lat, lon)}
                onRefreshAll={() => void refreshAllWidgets()}
              />
            )}
          </div>
        </div>
      </main>

      {/* Inspection Modal when clicking a WhatsApp/Email/Event/Clock item in the widget */}
      {activeInspection && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveInspection(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                {activeInspection.meta && (
                  <div className="text-xs font-medium text-[#5B6575]">{activeInspection.meta}</div>
                )}
                <h3 className="text-base font-bold text-[#192234] mt-0.5">
                  {activeInspection.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveInspection(null)}
                aria-label="Kapat"
                className="p-1 text-slate-400 hover:text-[#192234] rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#414A58] mt-3 leading-relaxed">
              {activeInspection.subtitle}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveInspection(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
