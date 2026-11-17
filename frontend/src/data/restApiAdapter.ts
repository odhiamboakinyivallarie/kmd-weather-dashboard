
import type {
  ForecastDataset,
  ForecastPoint,
  WeatherAlert,
  WeatherDataAdapter,
  WeatherParameter,
} from '@/types/weather';

const API_URL = 'http://127.0.0.1:8000';

interface CountyWeatherRecord {
  county: string;
  time: string;
  rainfall: number | null;
  min_temp: number | null;
  max_temp: number | null;
  wind_speed: number | null;
  humidity: number | null;
  grid_points: number | null;
}

interface CountySummaryResponse {
  count: number;
  records: CountyWeatherRecord[];
}

export class RestApiAdapter implements WeatherDataAdapter {
  readonly id = 'kmd-api';
  readonly label = 'KMD forecast data (backend)';
  readonly simulated = false;

  async fetch(): Promise<ForecastDataset> {
    const response = await fetch(`${API_URL}/county-summary`);

    if (!response.ok) {
      throw new Error(
        `Weather API request failed: ${response.status}`
      );
    }

    const data: CountySummaryResponse = await response.json();

    const fetchedAt = new Date().toISOString();

    const points: ForecastPoint[] = [];

for (const record of data.records) {
  const validAt = new Date(
    `${record.time}T00:00:00+03:00`
  ).toISOString();

  if (record.rainfall !== null) {
    points.push({
      parameter: 'rainfall',
      county: record.county,
      issuedAt: fetchedAt,
      validAt,
      value: record.rainfall,
      unit: 'mm',
      status: 'stale',
      source: 'KMD daily NetCDF forecast',
    });
  }

  if (
    record.min_temp !== null &&
    record.max_temp !== null
  ) {
    points.push({
      parameter: 'temperature',
      county: record.county,
      issuedAt: fetchedAt,
      validAt,
      value: record.max_temp,
      minTemp: record.min_temp,
      maxTemp: record.max_temp,
      unit: '°C',
      status: 'stale',
      source: 'KMD daily NetCDF forecast',
    });
  }

  if (record.wind_speed !== null) {
    points.push({
      parameter: 'windSpeed',
      county: record.county,
      issuedAt: fetchedAt,
      validAt,
      value: record.wind_speed,
      unit: 'm/s',
      status: 'stale',
      source: 'KMD daily NetCDF forecast',
    });
  }

  if (record.humidity !== null) {
    points.push({
      parameter: 'humidity',
      county: record.county,
      issuedAt: fetchedAt,
      validAt,
      value: record.humidity,
      unit: '%',
      status: 'stale',
      source: 'KMD daily NetCDF forecast',
    });
  }
}

const availableParameters: WeatherParameter[] = [
  'rainfall',
  'temperature',
  'windSpeed',
  'humidity',
];
const validTimes = [
  ...new Set(
    data.records.map((record) =>
      new Date(
        `${record.time}T00:00:00+03:00`
      ).toISOString()
    )
  ),
].sort();

    return {
      source: this.label,
      status: 'stale',
      fetchedAt,
      issuedAt: fetchedAt,
      availableParameters,
      validTimes: validTimes,
      points,
    };
  }

  async fetchAlerts(): Promise<WeatherAlert[]> {
    // No verified alert endpoint exists yet.
    return [];
  }
}
