
export type WeatherParameter =
  | 'rainfall'
  | 'temperature'
  | 'windSpeed'
  | 'humidity';

export type DataStatus =
  | 'live'
  | 'simulated'
  | 'stale'
  | 'unavailable';

export interface ParameterDefinition {
  id: WeatherParameter;
  label: string;
  unit: string;
  description: string;
  colorRamp: {
    value: number;
    color: string;
    label: string;
  }[];
  unavailableReason?: string;
}

export interface ForecastPoint {
  parameter: WeatherParameter;
  county: string;
  issuedAt: string;
  validAt: string;
  value: number;
  unit: string;
  status: DataStatus;
  source: string;

  // Optional temperature range from the backend
  minTemp?: number | null;
  maxTemp?: number | null;
}

export interface ForecastDataset {
  source: string;
  status: DataStatus;
  fetchedAt: string;
  issuedAt: string;
  availableParameters: WeatherParameter[];
  validTimes: string[];
  points: ForecastPoint[];
}

export interface WeatherAlert {
  id: string;
  county: string;
  parameter: WeatherParameter;
  severity: 'info' | 'advisory' | 'watch' | 'warning';
  title: string;
  detail: string;
  validAt: string;
  simulated: boolean;
}

export interface WeatherDataAdapter {
  readonly id: string;
  readonly label: string;
  readonly simulated: boolean;
  fetch(): Promise<ForecastDataset>;
  fetchAlerts(): Promise<WeatherAlert[]>;
}

