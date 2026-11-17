
import type { ParameterDefinition, WeatherParameter } from '@/types/weather';

const rainfallRamp = [
  { value: 0, color: '#eff6ff', label: 'No rain' },
  { value: 0.01, color: '#bfdbfe', label: 'Very light' },
  { value: 0.05, color: '#93c5fd', label: 'Light' },
  { value: 0.16, color: '#60a5fa', label: 'Light to moderate' },
  { value: 0.61, color: '#38bdf8', label: 'Moderate' },
  { value: 1, color: '#22c55e', label: 'Moderate to heavy' },
  { value: 5, color: '#a3e635', label: 'Heavy' },
  { value: 10, color: '#facc15', label: 'Very heavy' },
  { value: 50, color: '#f97316', label: 'Intense' },
  { value: 156.73, color: '#dc2626', label: 'Extreme' },
];


const minTemperatureRamp = [
  { value: 15.73, color: '#1e3a8a', label: 'Very cold' },
  { value: 17.79, color: '#2563eb', label: 'Cold' },
  { value: 19.17, color: '#0ea5e9', label: 'Cool' },
  { value: 20.70, color: '#06b6d4', label: 'Mild' },
  { value: 22.20, color: '#14b8a6', label: 'Cool and mild' },
  { value: 23.18, color: '#22c55e', label: 'Comfortable' },
  { value: 23.90, color: '#a3e635', label: 'Warm' },
  { value: 24.58, color: '#facc15', label: 'Warm night' },
  { value: 25.96, color: '#f97316', label: 'Hot night' },
  { value: 30.77, color: '#dc2626', label: 'Very hot night' },
];

const maxTemperatureRamp = [
  { value: 26.19, color: '#1e3a8a', label: 'Very cold' },
  { value: 27.12, color: '#2563eb', label: 'Cold' },
  { value: 28.79, color: '#0ea5e9', label: 'Cool' },
  { value: 30.19, color: '#06b6d4', label: 'Mild' },
  { value: 31.27, color: '#14b8a6', label: 'Comfortable' },
  { value: 32.21, color: '#22c55e', label: 'Warm' },
  { value: 33.07, color: '#a3e635', label: 'Warm to hot' },
  { value: 33.81, color: '#facc15', label: 'Hot' },
  { value: 34.69, color: '#f97316', label: 'Very hot' },
  { value: 39.26, color: '#dc2626', label: 'Extreme heat' },
];

const windSpeedRamp = [
  { value: 1.43, color: '#22c55e', label: 'Calm' },
  { value: 2.09, color: '#84cc16', label: 'Light breeze' },
  { value: 2.46, color: '#a3e635', label: 'Gentle breeze' },
  { value: 2.75, color: '#facc15', label: 'Light wind' },
  { value: 3.02, color: '#fbbf24', label: 'Moderate wind' },
  { value: 3.32, color: '#fb923c', label: 'Fresh breeze' },
  { value: 3.72, color: '#f97316', label: 'Strong breeze' },
  { value: 4.23, color: '#ea580c', label: 'Strong wind' },
  { value: 5.11, color: '#dc2626', label: 'Very strong wind' },
  { value: 14.48, color: '#7c2d12', label: 'Extreme wind' },
];

const humidityRamp = [
  { value: 42.44, color: '#f97316', label: 'Very dry' },
  { value: 47.77, color: '#fb923c', label: 'Dry' },
  { value: 51.75, color: '#facc15', label: 'Low humidity' },
  { value: 54.93, color: '#a3e635', label: 'Moderate humidity' },
  { value: 58.26, color: '#84cc16', label: 'Comfortable' },
  { value: 61.18, color: '#22c55e', label: 'Moderate' },
  { value: 64.23, color: '#14b8a6', label: 'Humid' },
  { value: 68.29, color: '#06b6d4', label: 'Very humid' },
  { value: 78.11, color: '#3b82f6', label: 'High humidity' },
  { value: 99.70, color: '#1e3a8a', label: 'Very high humidity' },
];

export const PARAMETERS: Record<WeatherParameter, ParameterDefinition> = {
  rainfall: {
    id: 'rainfall',
    label: 'Rainfall',
    unit: 'mm',
    description: 'Daily accumulated rainfall.',
    colorRamp: rainfallRamp,
  },
  temperature: {
  id: 'temperature',
  label: 'Temperature',
  unit: '°C',
  description: 'Daily minimum or maximum near-surface air temperature.',
  colorRamp: maxTemperatureRamp,
},
  windSpeed: {
    id: 'windSpeed',
    label: 'Wind speed',
    unit: 'km/h',
    description: 'Mean near-surface wind speed.',
    colorRamp: windSpeedRamp,
    unavailableReason: 'Wind speed data is not yet available.',
  },
  humidity: {
    id: 'humidity',
    label: 'Humidity',
    unit: '%',
    description: 'Relative humidity near the surface.',
    colorRamp: humidityRamp,
    unavailableReason: 'Humidity data is not yet available.',
  },
};

export const PARAMETER_ORDER: WeatherParameter[] = [
  'rainfall',
  'temperature',
  'windSpeed',
  'humidity',
];
export function getColorRamp(
  parameter: WeatherParameter,
  temperatureMode: 'min' | 'max' = 'max'
) {
  if (parameter === 'temperature') {
    return temperatureMode === 'min'
      ? minTemperatureRamp
      : maxTemperatureRamp;
  }

  return PARAMETERS[parameter].colorRamp;
}
export function colorForValue(
  parameter: WeatherParameter,
  value: number,
  temperatureMode: 'min' | 'max' = 'max'
): string {
  const ramp = getColorRamp(parameter, temperatureMode);

  for (let i = 0; i < ramp.length; i++) {
    if (value <= ramp[i].value) {
      return ramp[i].color;
    }
  }

  return ramp[ramp.length - 1].color;
}
