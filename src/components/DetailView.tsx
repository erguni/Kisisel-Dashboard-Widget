import React from 'react';
import { ArrowLeft, RefreshCw, MapPin, HardDrive, Cpu, CloudSun } from 'lucide-react';
import { DetailSection, DeviceStats, WeatherState } from '../types/widget';
import { formatBytes } from '../utils/widgetHelpers';

interface DetailViewProps {
  section: Exclude<DetailSection, null>;
  deviceStats: DeviceStats;
  weather: WeatherState;
  onBack: () => void;
  onRefreshAll: () => void;
  onRequestLocation: () => void;
  onSelectCity: (label: string, lat: number, lon: number) => void;
}

const CITY_PRESETS = [
  { label: 'İstanbul', lat: 41.0082, lon: 28.9784 },
  { label: 'Ankara', lat: 39.9334, lon: 32.8597 },
  { label: 'İzmir', lat: 38.4237, lon: 27.1428 },
];

export const DetailView: React.FC<DetailViewProps> = ({
  section,
  deviceStats,
  weather,
  onBack,
  onRefreshAll,
  onRequestLocation,
  onSelectCity,
}) => {
  const meta =
    section === 'storage'
      ? {
          title: 'Depolama',
          subtitle: 'Dahili depolama kullanımının cihazdan alınan özeti.',
          icon: <HardDrive className="w-5 h-5 text-[#2962FF]" />,
        }
      : section === 'ram'
        ? {
            title: 'RAM Optimizasyonu',
            subtitle: 'Bellek durumu ve cihazın arka plan uygulaması optimizasyon bilgileri.',
            icon: <Cpu className="w-5 h-5 text-[#2962FF]" />,
          }
        : {
            title: 'Hava Durumu',
            subtitle: 'Widget için kaydedilen hava durumu bilgileri.',
            icon: <CloudSun className="w-5 h-5 text-[#2962FF]" />,
          };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#F4F6FA] border border-slate-200 shrink-0">
              {meta.icon}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#192234]">{meta.title}</h2>
              <p className="text-sm text-[#5B6575] mt-1">{meta.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#192234] bg-[#F4F6FA] hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ayarlara dön
          </button>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          {section === 'storage' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Toplam</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.storageTotalBytes)}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Kullanılan</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.storageUsedBytes)} — %{deviceStats.storageUsedPct}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Boş</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.storageFreeBytes)}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#5B6575] mb-1.5">
                  <span>Kullanım Oranı</span>
                  <span className="font-mono-tabular font-semibold text-[#192234]">
                    %{deviceStats.storageUsedPct}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2962FF] rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(2, deviceStats.storageUsedPct))}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-[#5B6575]">
                Not: Tarayıcı ortamında depolama değerleri StorageManager API tahmininden alınır;
                Android uygulamasında cihazın dahili depolama alanı (`StatFs`) okunur.
              </p>
            </div>
          )}

          {section === 'ram' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Toplam RAM</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.ramTotalBytes)}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Kullanılan</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.ramUsedBytes)} — %{deviceStats.ramUsedPct}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Boş RAM</div>
                  <div className="text-lg font-bold text-[#192234] mt-1 font-mono-tabular">
                    {formatBytes(deviceStats.ramFreeBytes)}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[#5B6575]">Cihaz Sıcaklığı</div>
                  <div className="text-base font-bold text-[#192234] mt-0.5 font-mono-tabular">
                    {deviceStats.temperatureC}°C
                  </div>
                </div>
                <div className="text-xs text-[#5B6575]">Normal çalışma aralığı</div>
              </div>
            </div>
          )}

          {section === 'weather' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Sıcaklık</div>
                  <div className="text-2xl font-bold text-[#192234] mt-1 tabular-nums">
                    {weather.val}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80">
                  <div className="text-xs font-medium text-[#5B6575]">Durum</div>
                  <div className="text-lg font-bold text-[#192234] mt-1">{weather.desc}</div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[#414A58]">
                  <MapPin className="w-4 h-4 text-[#2962FF] shrink-0" />
                  <span>{weather.location}</span>
                </div>
                {weather.lastUpdated && (
                  <span className="text-xs text-[#5B6575] font-mono-tabular">
                    Son güncelleme: {weather.lastUpdated}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onRequestLocation}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2962FF] hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Konumu Al ve Güncelle
                </button>
                {CITY_PRESETS.map((city) => (
                  <button
                    key={city.label}
                    type="button"
                    onClick={() => onSelectCity(city.label, city.lat, city.lon)}
                    className="px-3 py-2 text-xs font-medium text-[#192234] bg-[#F4F6FA] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    {city.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRefreshAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#192234] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Widget&apos;ı şimdi yenile
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-xs font-semibold text-[#192234] bg-[#F4F6FA] hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
            >
              Ayarlara dön
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
