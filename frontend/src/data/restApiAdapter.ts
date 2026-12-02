
import type {
  ForecastDataset,
  ForecastPoint,
  WeatherAlert,
  WeatherDataAdapter,
  WeatherParameter,
} from '@/types/weather';

interface CountyWeatherRecord {
  county: string;
  time: string;
  rainfall: number | null;
  min_temp: number | null;
  max_temp: number | null;
  wind_speed: number | null;
  humidity: number | null;
  grid_points: number | null;
  forecast_issue_date: string | null;
  forecast_age_days: number | null;
  forecast_is_stale: boolean | null;
}

interface CountySummaryResponse {
  count: number;
  records: CountyWeatherRecord[];
}

/**
 * Converts backend dates into valid ISO date strings.
 * Dates without a timezone are interpreted as East Africa Time.
 */
function normalizeForecastDate(value: string): string {
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

  let normalizedValue = value;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    normalizedValue = `${value}T00:00:00+03:00`;
  } else if (!hasTimezone) {
    normalizedValue = `${value}+03:00`;
  }

  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid forecast date received from backend: ${value}`);
  }

  return date.toISOString();
}

export class RestApiAdapter implements WeatherDataAdapter {
  readonly id = 'kmd-api';
  readonly label = 'KMD forecast data (backend)';
  readonly simulated = false;

  async fetch(): Promise<ForecastDataset> {
    const response = await fetch('/county-summary');

    if (!response.ok) {
      throw new Error(
        `Weather API request failed: ${response.status}`
      );
    }

    const data: CountySummaryResponse = await response.json();

    if (!data.records || data.records.length === 0) {
      throw new Error('The backend returned no county forecast records.');
    }

    const fetchedAt = new Date().toISOString();
    const firstRecord = data.records[0];

    const forecastIssueDate = firstRecord.forecast_issue_date
      ? normalizeForecastDate(firstRecord.forecast_issue_date)
      : fetchedAt;

    const forecastIsStale =
      firstRecord.forecast_is_stale ?? true;

    const points: ForecastPoint[] = [];

    for (const record of data.records) {
      const validAt = normalizeForecastDate(record.time);

      const issuedAt = record.forecast_issue_date
        ? normalizeForecastDate(record.forecast_issue_date)
        : forecastIssueDate;

      const isRecordStale =
        record.forecast_is_stale ?? forecastIsStale;

      const pointStatus = isRecordStale ? 'stale' : 'live';

      if (record.rainfall !== null) {
        points.push({
          parameter: 'rainfall',
          county: record.county,
          issuedAt,
          validAt,
          value: record.rainfall,
          unit: 'mm',
          status: pointStatus,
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
          issuedAt,
          validAt,
          value: record.max_temp,
          minTemp: record.min_temp,
          maxTemp: record.max_temp,
          unit: '°C',
          status: pointStatus,
          source: 'KMD daily NetCDF forecast',
        });
      }

      if (record.wind_speed !== null) {
        points.push({
          parameter: 'windSpeed',
          county: record.county,
          issuedAt,
          validAt,
          value: record.wind_speed,
          unit: 'km/h',
          status: pointStatus,
          source: 'KMD daily NetCDF forecast',
        });
      }

      if (record.humidity !== null) {
        points.push({
          parameter: 'humidity',
          county: record.county,
          issuedAt,
          validAt,
          value: record.humidity,
          unit: '%',
          status: pointStatus,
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
          normalizeForecastDate(record.time)
        )
      ),
    ].sort();

    return {
      source: this.label,
      status: forecastIsStale ? 'stale' : 'live',
      fetchedAt,
      issuedAt: forecastIssueDate,
      availableParameters,
      validTimes,
      points,
    };
  }

  async fetchAlerts(): Promise<WeatherAlert[]> {
    // No verified alert endpoint exists yet.
    return [];
  }
}

