import * as Location from 'expo-location';
import type { WeatherKind } from '../types';

function mapWmoCode(code: number): WeatherKind {
  if (code === 0) return 'clear';
  if (code >= 1 && code <= 3) return 'clouds';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'clouds';
}

export async function fetchWeatherKind(): Promise<WeatherKind> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      return inferFallbackWeather();
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude } = position.coords;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
      `&longitude=${longitude}&current=weather_code&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) return inferFallbackWeather();

    const data = (await response.json()) as { current?: { weather_code?: number } };
    const code = data.current?.weather_code;
    if (typeof code !== 'number') return inferFallbackWeather();
    return mapWmoCode(code);
  } catch {
    return inferFallbackWeather();
  }
}

/** Lightweight seasonal fallback when location/network is unavailable. */
function inferFallbackWeather(): WeatherKind {
  const month = new Date().getMonth();
  const hour = new Date().getHours();
  if (month === 11 || month <= 1) return hour % 2 === 0 ? 'snow' : 'clouds';
  if (month >= 8 && month <= 10) return 'rain';
  if (hour < 6 || hour > 20) return 'clear';
  return 'clouds';
}
