
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

import type {
  ForecastDataset,
  WeatherAlert,
  DataStatus,
} from '@/types/weather';

import { RestApiAdapter } from '@/data/restApiAdapter';

interface WeatherDataContextValue {
  dataset: ForecastDataset | null;
  alerts: WeatherAlert[];
  status: DataStatus;
  loading: boolean;
  error: string | null;
  stale: boolean;
  lastUpdated: string | null;
  refresh: () => void;
  refreshIntervalMs: number;
  setRefreshIntervalMs: (ms: number) => void;
}

const WeatherDataContext =
  createContext<WeatherDataContextValue | null>(null);

const DEFAULT_REFRESH_MS = 10 * 60 * 1000;

export function WeatherDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const adapterRef = useRef(new RestApiAdapter());

  const [dataset, setDataset] =
    useState<ForecastDataset | null>(null);

  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [refreshIntervalMs, setRefreshIntervalMs] =
    useState(DEFAULT_REFRESH_MS);
  const [stale, setStale] = useState(true);

  const isFetching = useRef(false);

  const doFetch = useCallback(async () => {
    if (isFetching.current) return;

    isFetching.current = true;
    setLoading(true);
    setError(null);

    try {
      const ds = await adapterRef.current.fetch();
      console.log('ACTIVE ADAPTER:', adapterRef.current.id);
      console.log('API DATASET:', ds);
      const al = await adapterRef.current.fetchAlerts();

      setDataset(ds);
      setAlerts(al);
      setLastUpdated(ds.fetchedAt);

      // The source file's actual issue time has not yet been verified.
      // Keep the dataset marked as stale rather than calling it live.
      setStale(ds.status === 'stale');
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : 'Failed to load weather data.';

      setError(msg);
      setStale(true);
    } finally {
      isFetching.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    doFetch();
  }, [doFetch]);

  useEffect(() => {
    if (refreshIntervalMs <= 0) return;

    const id = setInterval(doFetch, refreshIntervalMs);

    return () => clearInterval(id);
  }, [doFetch, refreshIntervalMs]);

  const status: DataStatus =
    error && !dataset
      ? 'unavailable'
      : stale
        ? 'stale'
        : dataset?.status ?? 'unavailable';

  const value: WeatherDataContextValue = {
    dataset,
    alerts,
    status,
    loading,
    error,
    stale,
    lastUpdated,
    refresh: doFetch,
    refreshIntervalMs,
    setRefreshIntervalMs,
  };

  return (
    <WeatherDataContext.Provider value={value}>
      {children}
    </WeatherDataContext.Provider>
  );
}

export function useWeatherData(): WeatherDataContextValue {
  const ctx = useContext(WeatherDataContext);

  if (!ctx) {
    throw new Error(
      'useWeatherData must be used within a WeatherDataProvider'
    );
  }

  return ctx;
}
