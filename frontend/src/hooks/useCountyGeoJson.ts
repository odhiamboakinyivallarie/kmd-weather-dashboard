
import { useEffect, useState } from 'react';
import type { FeatureCollection } from 'geojson';

type GeoData = FeatureCollection | null;

export function useCountyGeoJson(): {
  data: GeoData;
  constituencies: GeoData;
  wards: GeoData;
  error: string | null;
  adminError: string | null;
} {
  const [data, setData] = useState<GeoData>(null);
  const [constituencies, setConstituencies] = useState<GeoData>(null);
  const [wards, setWards] = useState<GeoData>(null);

  const [error, setError] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadGeoJson(
      path: string,
      onSuccess: (result: FeatureCollection) => void,
      onError: (message: string) => void
    ) {
      try {
        const response = await fetch(path);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result: FeatureCollection = await response.json();

        if (!cancelled) {
          onSuccess(result);
        }
      } catch (e) {
        if (!cancelled) {
          onError(e instanceof Error ? e.message : 'Unknown error');
        }
      }
    }

    Promise.all([
      loadGeoJson(
        '/data/kenya-counties.geojson',
        setData,
        setError
      ),
      loadGeoJson(
        '/data/constituencies.geojson',
        setConstituencies,
        (message) => setAdminError(`Constituencies: ${message}`)
      ),
      loadGeoJson(
        '/data/wards.geojson',
        setWards,
        (message) => setAdminError(`Wards: ${message}`)
      ),
    ]);

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    constituencies,
    wards,
    error,
    adminError,
  };
}

