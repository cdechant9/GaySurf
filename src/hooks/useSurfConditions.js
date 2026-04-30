import { useState, useEffect } from 'react';
import { circularMean } from '../utils/scoring';

// Offshore point near San Diego coast
const LAT = 32.72;
const LON = -117.38;

const SLOT_HOURS = {
  morning: [6, 7, 8, 9],
  afternoon: [11, 12, 13, 14],
  sunset: [17, 18, 19],
};

function avg(arr) {
  const valid = arr.filter((v) => v != null && !isNaN(v));
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
}

function sliceHours(times, values, targetHours) {
  return times
    .map((t, i) => {
      const hour = parseInt(t.split('T')[1]?.split(':')[0] ?? '-1', 10);
      return targetHours.includes(hour) ? values[i] : null;
    })
    .filter((v) => v != null);
}

export function useSurfConditions() {
  const [slots, setSlots] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fetchedAt, setFetchedAt] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const marineUrl =
        `https://marine-api.open-meteo.com/v1/marine` +
        `?latitude=${LAT}&longitude=${LON}` +
        `&hourly=wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_direction,swell_wave_period` +
        `&timezone=America%2FLos_Angeles&forecast_days=1`;

      const windUrl =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${LAT}&longitude=${LON}` +
        `&hourly=wind_speed_10m,wind_direction_10m` +
        `&timezone=America%2FLos_Angeles&forecast_days=1`;

      const [mRes, wRes] = await Promise.all([fetch(marineUrl), fetch(windUrl)]);
      if (!mRes.ok) throw new Error(`Marine API error ${mRes.status}`);
      if (!wRes.ok) throw new Error(`Weather API error ${wRes.status}`);

      const [mData, wData] = await Promise.all([mRes.json(), wRes.json()]);

      const mH = mData.hourly;
      const wH = wData.hourly;
      const times = mH.time;

      const result = {};
      for (const [slot, hours] of Object.entries(SLOT_HOURS)) {
        const waveHeights = sliceHours(times, mH.wave_height, hours);
        const wavePeriods = sliceHours(times, mH.wave_period, hours);
        const waveDirs = sliceHours(times, mH.wave_direction, hours);
        const swellHeights = sliceHours(times, mH.swell_wave_height, hours);
        const swellDirs = sliceHours(times, mH.swell_wave_direction, hours);
        const swellPeriods = sliceHours(times, mH.swell_wave_period, hours);
        const windSpeeds = sliceHours(times, wH.wind_speed_10m, hours);
        const windDirs = sliceHours(times, wH.wind_direction_10m, hours);

        // Prefer swell data when swell is dominant (height > 0.3m)
        const avgSwellH = avg(swellHeights);
        const useSwellDir = avgSwellH != null && avgSwellH > 0.3;

        result[slot] = {
          waveHeight: avg(waveHeights) ?? 0.5,
          wavePeriod: avg(swellPeriods.length ? swellPeriods : wavePeriods) ?? 9,
          swellDir: useSwellDir
            ? circularMean(swellDirs.filter(Boolean))
            : circularMean(waveDirs.filter(Boolean)),
          windSpeed: avg(windSpeeds) ?? 10,
          windDirection: windDirs.length ? circularMean(windDirs.filter(Boolean)) : 70,
        };
      }

      setSlots(result);
      setFetchedAt(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return { slots, loading, error, fetchedAt, refresh: load };
}
