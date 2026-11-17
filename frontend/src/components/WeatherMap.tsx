
import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { colorForValue } from '@/data/parameters';
import type { WeatherParameter } from '@/types/weather';

const KENYA_CENTER: [number, number] = [0.4, 37.9];

const KENYA_BOUNDS: L.LatLngBoundsExpression = [
  [-5, 33.8],
  [4.8, 42],
];

type GeoData = FeatureCollection | null;

interface WeatherMapProps {
  geojson: GeoData;
  constituencies: GeoData;
  wards: GeoData;
  choropleth: Map<string, number>;
  parameter: WeatherParameter;
  selectedCounty: string | null;
  selectedConstituency: string | null;
  selectedWard: string | null;
  onSelectCounty: (name: string | null) => void;
  onSelectConstituency: (name: string | null) => void;
  onSelectWard: (name: string | null) => void;
  loading: boolean;
  temperatureMode: 'min' | 'max';
}

function MapSelectionZoom({
  geojson,
  constituencies,
  wards,
  selectedCounty,
  selectedConstituency,
  selectedWard,
}: {
  geojson: GeoData;
  constituencies: GeoData;
  wards: GeoData;
  selectedCounty: string | null;
  selectedConstituency: string | null;
  selectedWard: string | null;
}) {
  const map = useMap();

  useEffect(() => {
    let selectedFeature: Feature | undefined;
    let maxZoom = 8;

    if (selectedWard) {
      selectedFeature = wards?.features.find(
        (f) => f.properties?.name === selectedWard &&
          f.properties?.constituency === selectedConstituency
      );
      maxZoom = 11;
    } else if (selectedConstituency) {
      selectedFeature = constituencies?.features.find(
        (f) => f.properties?.name === selectedConstituency
      );
      maxZoom = 10;
    } else if (selectedCounty) {
      selectedFeature = geojson?.features.find(
        (f) => f.properties?.name === selectedCounty
      );
    }

    if (selectedFeature) {
      const bounds = L.geoJSON(selectedFeature as Feature<Geometry>).getBounds();

      if (bounds.isValid()) {
        map.fitBounds(bounds, {
          padding: [20, 20],
          maxZoom,
        });
      }
    } else if (!selectedCounty) {
      map.fitBounds(KENYA_BOUNDS, { padding: [10, 10] });
    }
  }, [
    map,
    geojson,
    constituencies,
    wards,
    selectedCounty,
    selectedConstituency,
    selectedWard,
  ]);

  return null;
}

function ResetViewControl({
  onReset,
}: {
  onReset: () => void;
}) {
  const map = useMap();

  useEffect(() => {
    const control = L.Control.extend({
      onAdd: () => {
        const btn = L.DomUtil.create('button', 'map-reset-btn');
        btn.innerHTML = '⤢';
        btn.title = 'Reset to full Kenya view';
        btn.style.cssText =
          'background:#0b1f3a;color:#e2e8f0;border:none;width:34px;height:34px;font-size:16px;cursor:pointer;border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,0.3);';

        L.DomEvent.on(btn, 'click', (e) => {
          L.DomEvent.stopPropagation(e);
          onReset();
        });

        return btn;
      },
    });

    const instance = new (control as unknown as new (
      opts: object
    ) => L.Control)({ position: 'topleft' });

    map.addControl(instance);

    return () => {
      map.removeControl(instance);
    };
  }, [map, onReset]);

  return null;
}

export function WeatherMap({
  geojson,
  constituencies,
  wards,
  choropleth,
  parameter,
  temperatureMode,
  selectedCounty,
  selectedConstituency,
  selectedWard,
  onSelectCounty,
  onSelectConstituency,
  onSelectWard,
  loading,
}: WeatherMapProps) {
  const mapRef = useRef<L.Map | null>(null);

  const visibleConstituencies = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: (constituencies?.features ?? []).filter(
        (f) => f.properties?.county === selectedCounty
      ),
    }),
    [constituencies, selectedCounty]
  );

  const visibleWards = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: (wards?.features ?? []).filter(
        (f) =>
          f.properties?.constituency === selectedConstituency &&
          f.properties?.county === selectedCounty
      ),
    }),
    [wards, selectedConstituency, selectedCounty]
  );

  const styleCounty = (feature: Feature<Geometry> | undefined) => {
    const name = feature?.properties?.name as string | undefined;
    const value = name ? choropleth.get(name) : undefined;
    const selected = name === selectedCounty;

    return {
      fillColor:
        value !== undefined
          ? colorForValue(parameter, value, temperatureMode)
          : '#dfe6f0',
      weight: selected ? 4 : 1.5,
      color: selected ? '#38bdf8' : '#64748b',
      opacity: 1,
      fillOpacity: 0.65,
    };
  };

  const styleConstituency = (feature: Feature<Geometry> | undefined) => {
    const selected =
      feature?.properties?.name === selectedConstituency;

    return {
      color: selected ? '#38bdf8' : '#f8fafc',
      weight: selected ? 4 : 2,
      fillColor: '#38bdf8',
      fillOpacity: selected ? 0.35 : 0.08,
    };
  };

  const styleWard = (feature: Feature<Geometry> | undefined) => {
    const selected = feature?.properties?.name === selectedWard;

    return {
      color: selected ? '#38bdf8' : '#facc15',
      weight: selected ? 4 : 1.5,
      fillColor: '#38bdf8',
      fillOpacity: selected ? 0.4 : 0.04,
    };
  };

  const handleReset = () => {
    onSelectCounty(null);
    onSelectConstituency(null);
    onSelectWard(null);
    mapRef.current?.fitBounds(KENYA_BOUNDS, { padding: [10, 10] });
  };

  if (!geojson) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-500">
          Loading county boundaries…
        </p>
      </div>
    );
  }

  return (
    <MapContainer
      center={KENYA_CENTER}
      zoom={6}
      minZoom={5}
      maxZoom={12}
      scrollWheelZoom={false}
      zoomControl={true}
      style={{ height: '100%', width: '100%' }}
      ref={(map) => {
        if (map) mapRef.current = map;
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapSelectionZoom
        geojson={geojson}
        constituencies={constituencies}
        wards={wards}
        selectedCounty={selectedCounty}
        selectedConstituency={selectedConstituency}
        selectedWard={selectedWard}
      />

      <ResetViewControl onReset={handleReset} />

      <GeoJSON
        key={`counties-${parameter}-${selectedCounty}`}
        data={geojson as FeatureCollection}
        style={styleCounty}
        onEachFeature={(feature, layer) => {
          const name = feature.properties?.name as string;
          if (!name) return;

          const value = choropleth.get(name);

          layer.bindTooltip(
            `<strong>${name}</strong>${
              value !== undefined
                ? `<br/><span style="color:#38bdf8">${value.toFixed(1)}</span>`
                : ''
            }`,
            { sticky: true, direction: 'top', opacity: 0.95 }
          );

          layer.on('click', () => {
            onSelectCounty(name);
            onSelectConstituency(null);
            onSelectWard(null);
          });
        }}
      />

      {selectedCounty && (
        <GeoJSON
          key={`constituencies-${selectedCounty}-${selectedConstituency}`}
          data={visibleConstituencies as FeatureCollection}
          style={styleConstituency}
          onEachFeature={(feature, layer) => {
            const name = feature.properties?.name as string;
            if (!name) return;

            layer.bindTooltip(name, {
              sticky: true,
              direction: 'top',
            });

            layer.on('click', () => {
              onSelectConstituency(name);
              onSelectWard(null);
            });
          }}
        />
      )}

      {selectedConstituency && (
        <GeoJSON
          key={`wards-${selectedConstituency}-${selectedWard}`}
          data={visibleWards as FeatureCollection}
          style={styleWard}
          onEachFeature={(feature, layer) => {
            const name = feature.properties?.name as string;
            if (!name) return;

            layer.bindTooltip(name, {
              sticky: true,
              direction: 'top',
            });

            layer.on('click', () => onSelectWard(name));
          }}
        />
      )}

      {loading && (
        <div
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 500 }}
          className="rounded-lg bg-[#0b1f3a]/90 px-3 py-1.5 text-xs text-sky-300 shadow-lg"
        >
          Updating…
        </div>
      )}
    </MapContainer>
  );
}
