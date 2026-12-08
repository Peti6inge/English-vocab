import { useEffect, useState } from 'react';
import { resolveAtmosphere } from '../lib/atmosphere';
import { fetchWeatherKind } from '../lib/weather';
import type { Atmosphere, WeatherKind } from '../types';

export function useAtmosphere() {
  const [weather, setWeather] = useState<WeatherKind>('clouds');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let mounted = true;
    (async () => {
      const kind = await fetchWeatherKind();
      if (mounted) setWeather(kind);
    })();

    const tick = setInterval(() => setNow(new Date()), 60_000);
    return () => {
      mounted = false;
      clearInterval(tick);
    };
  }, []);

  const atmosphere: Atmosphere = resolveAtmosphere(weather, now);
  return atmosphere;
}
