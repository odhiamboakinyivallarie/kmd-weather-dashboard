import type {
  ForecastDataset,
  ForecastPoint,
  WeatherParameter,
  WeatherAlert,
  WeatherDataAdapter,
  DataStatus,
} from '@/types/weather';
import { PARAMETERS, PARAMETER_ORDER } from './parameters';

/**
 * Simulated data adapter.
 *
 * Produces deterministic, plausible-looking forecast values for all 47
 * counties across a 72-hour horizon. It is NOT real weather data and every
 * value it returns is tagged with status "simulated" and source "Simulated
 * data (demonstration)".
 
 * The class implements `WeatherDataAdapter`, so it can be swapped for a real
 * API adapter (e.g. `RestApiAdapter`) without touching any UI code. The
 * contract is: call `fetch()` to get the latest dataset, `fetchAlerts()` to
 * get derived alerts.
 *
 * Determinism: a seeded pseudo-random generator means the same county /
 * parameter / time always yields the same value. A "refresh" bumps the seed
 * so values shift slightly, mimicking a new model run, but the base pattern
 * stays realistic.
 */

// Approximate county centres [lat, lon]. Used to give each county a
// geographically sensible climate profile (coastal counties warmer and
// wetter, northern counties hotter and drier, highlands cooler).
const COUNTY_PROFILES: Record<string, { lat: number; lon: number; elev: number }> = {
  Baringo: { lat: 0.5, lon: 36.0, elev: 1100 },
  Bomet: { lat: -0.78, lon: 35.3, elev: 1900 },
  Bungoma: { lat: 0.57, lon: 34.56, elev: 1400 },
  Busia: { lat: 0.46, lon: 34.11, elev: 1200 },
  'Elgeyo-Marakwet': { lat: 0.67, lon: 35.5, elev: 1800 },
  Embu: { lat: -0.53, lon: 37.45, elev: 1500 },
  Garissa: { lat: -0.45, lon: 39.65, elev: 150 },
  'Homa Bay': { lat: -0.53, lon: 34.45, elev: 1200 },
  Isiolo: { lat: 0.35, lon: 37.58, elev: 1000 },
  Kajiado: { lat: -1.84, lon: 36.75, elev: 1700 },
  Kakamega: { lat: 0.28, lon: 34.75, elev: 1500 },
  Kericho: { lat: -0.37, lon: 35.3, elev: 2000 },
  Kiambu: { lat: -1.17, lon: 36.83, elev: 1800 },
  Kilifi: { lat: -3.63, lon: 39.85, elev: 80 },
  Kirinyaga: { lat: -0.5, lon: 37.3, elev: 1600 },
  Kisii: { lat: -0.68, lon: 34.78, elev: 1700 },
  Kisumu: { lat: -0.09, lon: 34.77, elev: 1150 },
  Kitui: { lat: -1.37, lon: 38.0, elev: 1100 },
  Kwale: { lat: -4.17, lon: 39.45, elev: 300 },
  Laikipia: { lat: 0.36, lon: 36.8, elev: 2000 },
  Lamu: { lat: -2.27, lon: 40.9, elev: 20 },
  Machakos: { lat: -1.52, lon: 37.26, elev: 1700 },
  Makueni: { lat: -1.9, lon: 37.6, elev: 1200 },
  Mandera: { lat: 3.94, lon: 41.87, elev: 500 },
  Marsabit: { lat: 2.54, lon: 37.99, elev: 1300 },
  Meru: { lat: 0.05, lon: 37.65, elev: 1700 },
  Migori: { lat: -1.07, lon: 34.47, elev: 1300 },
  Mombasa: { lat: -4.04, lon: 39.66, elev: 50 },
  "Murang'a": { lat: -0.72, lon: 37.15, elev: 1700 },
  Nairobi: { lat: -1.29, lon: 36.82, elev: 1800 },
  Nakuru: { lat: -0.3, lon: 36.07, elev: 1900 },
  Nandi: { lat: 0.2, lon: 35.1, elev: 2000 },
  Narok: { lat: -1.08, lon: 35.8, elev: 1900 },
  Nyamira: { lat: -0.58, lon: 34.75, elev: 1700 },
  Nyandarua: { lat: -0.17, lon: 36.8, elev: 2400 },
  Nyeri: { lat: -0.42, lon: 36.95, elev: 1800 },
  Samburu: { lat: 1.0, lon: 36.8, elev: 1100 },
  Siaya: { lat: 0.18, lon: 34.3, elev: 1150 },
  'Taita-Taveta': { lat: -3.5, lon: 38.5, elev: 600 },
  'Tana River': { lat: -1.5, lon: 39.5, elev: 100 },
  'Tharaka-Nithi': { lat: -0.08, lon: 37.7, elev: 1600 },
  'Trans-Nzoia': { lat: 1.02, lon: 34.77, elev: 1900 },
  Turkana: { lat: 3.0, lon: 35.5, elev: 400 },
  'Uasin Gishu': { lat: 0.51, lon: 35.27, elev: 2100 },
  Vihiga: { lat: 0.05, lon: 34.7, elev: 1600 },
  Wajir: { lat: 1.75, lon: 40.6, elev: 300 },
  'West Pokot': { lat: 1.5, lon: 35.1, elev: 1200 },
};

export const COUNTY_NAMES = Object.keys(COUNTY_PROFILES).sort();

// Deterministic seeded RNG (mulberry32).
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class SimulatedWeatherAdapter implements WeatherDataAdapter {
  readonly id = 'simulated';
  readonly label = 'Simulated data (demonstration)';
  readonly simulated = true;

  private seed = 1000;

  /** Advance the seed to mimic a new model run arriving. */
  refresh(): void {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
  }

  async fetch(): Promise<ForecastDataset> {
    const now = new Date();
    // Issue time: now, rounded to the hour.
    const issuedAt = new Date(now);
    issuedAt.setMinutes(0, 0, 0);

    // Valid times: 56 steps, 3-hourly, covering 7 days.
const validTimes: string[] = [];

for (let i = 1; i <= 56; i++) {
  const t = new Date(issuedAt.getTime() + i * 3 * 3600 * 1000);
  validTimes.push(t.toISOString());
}
    const points: ForecastPoint[] = [];
    const availableParameters: WeatherParameter[] = [...PARAMETER_ORDER];

    for (const county of COUNTY_NAMES) {
      const profile = COUNTY_PROFILES[county];
      for (const param of availableParameters) {
        for (const validAt of validTimes) {
          points.push(
            this.makePoint(county, profile, param, validAt, issuedAt.toISOString())
          );
        }
      }
    }

    return {
      source: this.label,
      status: 'simulated',
      fetchedAt: now.toISOString(),
      issuedAt: issuedAt.toISOString(),
      availableParameters,
      validTimes,
      points,
    };
  }

  private makePoint(
    county: string,
    profile: { lat: number; lon: number; elev: number },
    parameter: WeatherParameter,
    validAt: string,
    issuedAt: string
  ): ForecastPoint {
    const def = PARAMETERS[parameter];
    const rng = mulberry32(
      hashString(county + parameter + validAt) ^ this.seed
    );

    // Diurnal cycle: hours since midnight at the valid time (EAT ≈ UTC+3).
    const d = new Date(validAt);
    const eatHour = (d.getUTCHours() + 3) % 24;
    const diurnal = Math.sin(((eatHour - 9) / 24) * 2 * Math.PI); // peak ~15h

    // Seasonal factor based on month (rains in Apr-May, Oct-Nov).
    const month = d.getUTCMonth();
    const season =
      month === 3 || month === 4 || month === 5 || month === 10 || month === 11
        ? 1.4
        : month === 0 || month === 6 || month === 7
        ? 0.3
        : 0.7;

    let value: number;
    switch (parameter) {
      case 'temperature': {
        // Base from elevation: lapse rate ~6.5°C per 1000m.
        const base = 28 - (profile.elev / 1000) * 6.5;
        const latFactor = (1.5 - Math.abs(profile.lat)) * 2;
        value = base + diurnal * 4 + (rng() - 0.5) * 2 + latFactor;
        value = Math.max(8, Math.min(42, value));
        break;
      }
      case 'rainfall': {
        const coastal = profile.elev < 200 ? 1.3 : 1;
        const dry = profile.elev < 400 && profile.lon > 38 && profile.lat > 0 ? 0.2 : 1;
        const base = 12 * season * coastal * dry;
        value = Math.max(0, base + (rng() - 0.4) * 10 + diurnal * 4);
        value = Math.round(value * 10) / 10;
        break;
      }
      case 'windSpeed': {
        const highland = profile.elev > 1800 ? 1.4 : 1;
        value = 3 + rng() * 4 + Math.abs(diurnal) * 2 + (highland - 1) * 2;
        value = Math.round(value * 10) / 10;
        break;
      }
      case 'humidity': {
        const base = 70 - (profile.elev / 1000) * 8 + diurnal * -10 * -1;
        value = base + season * 10 + (rng() - 0.5) * 10;
        value = Math.max(15, Math.min(98, Math.round(value)));
        break;
      }
      default:
        value = 0;
    }

    return {
      parameter,
      county,
      issuedAt,
      validAt,
      value,
      unit: def.unit,
      status: 'simulated' as DataStatus,
      source: this.label,
    };
  }

  async fetchAlerts(): Promise<WeatherAlert[]> {
    const dataset = await this.fetch();
    const alerts: WeatherAlert[] = [];
    for (const county of COUNTY_NAMES) {
      const points = dataset.points.filter(
        (p) => p.county === county && p.parameter === 'rainfall'
      );
      const maxRain = points.reduce((m, p) => Math.max(m, p.value), 0);
      if (maxRain > 60) {
        const hit = points.find((p) => p.value === maxRain)!;
        alerts.push({
          id: `${county}-rain-${hit.validAt}`,
          county,
          parameter: 'rainfall',
          severity: 'warning',
          title: 'Heavy rainfall expected',
          detail: `Up to ${maxRain.toFixed(0)} mm of rain forecast in ${county}. Risk of localised flooding.`,
          validAt: hit.validAt,
          simulated: true,
        });
      }
      const temps = dataset.points.filter(
        (p) => p.county === county && p.parameter === 'temperature'
      );
      const maxTemp = temps.reduce((m, p) => Math.max(m, p.value), 0);
      if (maxTemp > 38) {
        const hit = temps.find((p) => p.value === maxTemp)!;
        alerts.push({
          id: `${county}-heat-${hit.validAt}`,
          county,
          parameter: 'temperature',
          severity: 'watch',
          title: 'Extreme heat',
          detail: `Temperatures up to ${maxTemp.toFixed(0)} °C forecast in ${county}. Stay hydrated and avoid midday sun.`,
          validAt: hit.validAt,
          simulated: true,
        });
      }
    }
    return alerts;
  }
}
