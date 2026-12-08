import type { Atmosphere, DayPart, Season, WeatherKind } from '../types';

export function getDayPart(date = new Date()): DayPart {
  const hour = date.getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 18) return 'day';
  if (hour >= 18 && hour < 21) return 'dusk';
  return 'night';
}

export function getSeason(date = new Date()): Season {
  const month = date.getMonth(); // 0-11, Europe/Northern hemisphere
  if (month === 11 || month <= 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
}

const PALETTES: Record<DayPart, Record<Season, [string, string, string]>> = {
  dawn: {
    winter: ['#1B2A41', '#4A6FA5', '#C9D6E8'],
    spring: ['#2C4A3E', '#6B9F78', '#E4F0D9'],
    summer: ['#3D2B1F', '#C47A3A', '#F3D5A5'],
    autumn: ['#2E1F18', '#A65D3F', '#E8C39E'],
  },
  day: {
    winter: ['#6B8CAE', '#A8C0D6', '#E8EEF4'],
    spring: ['#5E8F6B', '#A3C9A8', '#F0F5EC'],
    summer: ['#3E7EA6', '#7EB6D4', '#EAF4FA'],
    autumn: ['#8B6B4A', '#C4A574', '#F3E8D8'],
  },
  dusk: {
    winter: ['#1A2233', '#3D4F6F', '#8FA3C1'],
    spring: ['#24352C', '#4F735C', '#A8C4AE'],
    summer: ['#2A1E2E', '#7A4E5C', '#D4A28A'],
    autumn: ['#261810', '#6E3B28', '#C9895A'],
  },
  night: {
    winter: ['#070B14', '#121C2E', '#2A3A55'],
    spring: ['#0A120F', '#15251C', '#2C4034'],
    summer: ['#0B0E18', '#171F33', '#2E3A55'],
    autumn: ['#0C0A0A', '#1A1412', '#3A2A22'],
  },
};

export function resolveAtmosphere(
  weather: WeatherKind,
  date = new Date(),
): Atmosphere {
  const dayPart = getDayPart(date);
  const season = getSeason(date);
  let colors = [...PALETTES[dayPart][season]] as [string, string, string];

  if (weather === 'rain' || weather === 'storm') {
    colors = [shade(colors[0], -12), shade(colors[1], -8), shade(colors[2], -6)];
  } else if (weather === 'snow') {
    colors = [shade(colors[0], 8), shade(colors[1], 12), '#EEF3F8'];
  } else if (weather === 'fog') {
    colors = [shade(colors[0], 10), shade(colors[1], 16), shade(colors[2], 10)];
  }

  const statusStyle: Atmosphere['statusStyle'] =
    dayPart === 'day' || dayPart === 'dawn' ? 'dark' : 'light';

  return { dayPart, season, weather, colors, statusStyle };
}

function shade(hex: string, amount: number): string {
  const n = hex.replace('#', '');
  const num = Number.parseInt(n, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
