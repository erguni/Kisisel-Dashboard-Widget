import { formatShortTime, mapWeatherCode } from '../utils/widgetHelpers';

export interface FetchedWeather {
  val: string;
  desc: string;
  location: string;
  latitude: number;
  longitude: number;
  lastUpdated: string;
}

export async function fetchOpenMeteoWeather(
  latitude: number,
  longitude: number
): Promise<FetchedWeather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(5)}&longitude=${longitude.toFixed(5)}&current_weather=true`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Hava durumu servisi yanıt vermedi (${response.status})`);
  }
  const data = (await response.json()) as {
    current_weather?: {
      temperature?: number;
      weathercode?: number;
    };
  };

  const current = data.current_weather;
  if (!current || typeof current.temperature !== 'number' || typeof current.weathercode !== 'number') {
    throw new Error('Geçersiz hava durumu yanıtı alındı.');
  }

  const temp = Math.round(current.temperature);
  const { emoji, desc } = mapWeatherCode(current.weathercode);

  return {
    val: `${temp}°C ${emoji}`,
    desc,
    location: `Konum: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
    latitude,
    longitude,
    lastUpdated: formatShortTime(new Date()),
  };
}

export function getBrowserCoordinates(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Tarayıcınız konum servisini desteklemiyor.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        reject(new Error(error.message || 'Konum alınamadı.'));
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  });
}
