import { useMemo } from 'react';
import type { ForecastDataset, ForecastPoint, WeatherParameter } from '@/types/weather';

/**
 * Memoised selectors over a ForecastDataset. Each helper returns a stable
 * reference for a given county / parameter / time so child components don't
 * re-render unnecessarily.
 */

export function usePointMatrix(dataset: ForecastDataset | null) {
  return useMemo(() => {
    if (!dataset) return null;
    const byCountyParam = new Map<string, ForecastPoint[]>();
    for (const p of dataset.points) {
      const key = `${p.county}|${p.parameter}`;
      const arr = byCountyParam.get(key);
      if (arr) arr.push(p);
      else byCountyParam.set(key, [p]);
    }
    // sort each series by validAt
    for (const arr of byCountyParam.values()) {
      arr.sort((a, b) => new Date(a.validAt).getTime() - new Date(b.validAt).getTime());
    }
    return byCountyParam;
  }, [dataset]);
}

export function getSeries(
  matrix: Map<string, ForecastPoint[]> | null,
  county: string | null,
  parameter: WeatherParameter
): ForecastPoint[] {
  if (!matrix || !county) return [];
  return matrix.get(`${county}|${parameter}`) ?? [];
}

export function getValueForTime(
  matrix: Map<string, ForecastPoint[]> | null,
  county: string | null,
  parameter: WeatherParameter,
  validAt: string | null
): ForecastPoint | null {
  if (!matrix || !county || !validAt) return null;
  const series = getSeries(matrix, county, parameter);
  return series.find((p) => p.validAt === validAt) ?? null;
}

/** Build a choropleth lookup: county -> value for a parameter/time. */
export function buildChoropleth(
  matrix: Map<string, ForecastPoint[]> | null,
  parameter: WeatherParameter,
  validAt: string | null
): Map<string, number> {
  const m = new Map<string, number>();
  if (!matrix || !validAt) return m;
  for (const [key, series] of matrix.entries()) {
    const county = key.split('|')[0];
    const pt = series.find((p) => p.validAt === validAt);
    if (pt) m.set(county, pt.value);
  }
  return m;
}
