import { useEffect, useMemo, useState } from 'react';
import { MapPinned, Eye, Layers } from 'lucide-react';
import { WeatherDataProvider, useWeatherData } from '@/context/WeatherDataContext';
import { Header } from '@/components/Header';
import { WeatherMap } from '@/components/WeatherMap';
import { CountySearch } from '@/components/CountySearch';
import { ParameterSelector } from '@/components/ParameterSelector';
import { WeatherLegend } from '@/components/WeatherLegend';
import { ForecastTimeline } from '@/components/ForecastTimeline';
import { CountyInfoPanel } from '@/components/CountyInfoPanel';
import { ForecastChart } from '@/components/ForecastChart';
import { AlertsPanel } from '@/components/AlertsPanel';
import { AboutModal } from '@/components/AboutModal';
import { useCountyGeoJson } from '@/hooks/useCountyGeoJson';
import {
  usePointMatrix,
  getSeries,
  getValueForTime,
  buildChoropleth,
} from '@/hooks/useForecastSelectors';
import { PARAMETERS } from '@/data/parameters';
import type { WeatherParameter } from '@/types/weather';

function Dashboard() {
  const { dataset, alerts, status, loading, error } = useWeatherData();
  console.log('WEATHER DATA CHECK:', {
  source: dataset?.source,
  status,
  points: dataset?.points.length,
  error,
});
  const {
  data: geojson,
  constituencies,
  wards,
  error: geoError,
} = useCountyGeoJson();
  console.log('County GeoJSON:', geojson?.features.length);
  console.log('First county:', geojson?.features[0]?.properties);
  console.log(
  'Baringo coordinates:',
  JSON.stringify(
  geojson?.features[0]?.geometry?.coordinates?.[0]?.[0]?.slice(0, 3)
  )
);
  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
  const [selectedConstituency, setSelectedConstituency] =
  useState<string | null>(null);

  const [selectedWard, setSelectedWard] =
  useState<string | null>(null);
  
const constituencyOptions = useMemo(() => {
  if (!constituencies || !selectedCounty) return [];

  return constituencies.features
    .filter((feature) => feature.properties?.county === selectedCounty)
    .map((feature) => feature.properties?.name as string)
    .filter(Boolean)
    .sort();
}, [constituencies, selectedCounty]);

const wardOptions = useMemo(() => {
  if (!wards || !selectedCounty || !selectedConstituency) return [];

  return wards.features
    .filter(
      (feature) =>
        feature.properties?.county === selectedCounty &&
        feature.properties?.constituency === selectedConstituency
    )
    .map((feature) => feature.properties?.name as string)
    .filter(Boolean)
    .sort();
}, [wards, selectedCounty, selectedConstituency]);

  const [parameter, setParameter] = useState<WeatherParameter>('rainfall');
  const [temperatureMode, setTemperatureMode] = useState<'min' | 'max'>('max');
  const [timeIndex, setTimeIndex] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);

  const displayDataset = useMemo(() => {
  if (!dataset) return null;

  return {
    ...dataset,
    points: dataset.points.map((point) => {
      if (point.parameter !== 'temperature') return point;

      return {
        ...point,
        value:
          temperatureMode === 'min'
            ? point.minTemp ?? point.value
            : point.maxTemp ?? point.value,
      };
    }),
  };
}, [dataset, temperatureMode]);

const matrix = usePointMatrix(displayDataset);
  const validTimes = dataset?.validTimes ?? [];

  // Keep time index in range when dataset changes.
  useEffect(() => {
  if (validTimes.length === 0) return;

  const today = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Africa/Nairobi',
  });

  const todayIndex = validTimes.findIndex((time) => {
    const forecastDate = new Date(time).toLocaleDateString('en-CA', {
      timeZone: 'Africa/Nairobi',
    });

    return forecastDate === today;
  });

  if (todayIndex !== -1) {
    setTimeIndex(todayIndex);
  } else {
    const todayTime = new Date(`${today}T00:00:00+03:00`).getTime();

    const nearestIndex = validTimes.reduce(
      (bestIndex, time, index) => {
        const distance = Math.abs(new Date(time).getTime() - todayTime);
        const bestDistance = Math.abs(
          new Date(validTimes[bestIndex]).getTime() - todayTime
        );

        return distance < bestDistance ? index : bestIndex;
      },
      0
    );

    setTimeIndex(nearestIndex);
  }
}, [validTimes]);

  const selectedValidAt = validTimes[timeIndex] ?? null;
  const availableParams = dataset?.availableParameters ?? [];

  // If selected parameter becomes unavailable, fall back.
  useEffect(() => {
    if (availableParams.length > 0 && !availableParams.includes(parameter)) {
      setParameter(availableParams[0]);
    }
  }, [availableParams, parameter]);

  const choropleth = useMemo(
    () => buildChoropleth(matrix, parameter, selectedValidAt),
    [matrix, parameter, selectedValidAt]
  );

  const series = useMemo(
    () => getSeries(matrix, selectedCounty, parameter),
    [matrix, selectedCounty, parameter]
  );
  const point = useMemo(
    () => getValueForTime(matrix, selectedCounty, parameter, selectedValidAt),
    [matrix, selectedCounty, parameter, selectedValidAt]
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0a1929]">
      <Header
        onOpenInfo={() => setAboutOpen(true)}
        onOpenAlerts={() => setAboutOpen(false)}
        alertCount={alerts.length}
      />

      {/* Error / unavailable banner */}
      {error && !dataset && (
        <div className="border-b border-rose-700/50 bg-rose-900/20 px-4 py-2 text-center text-sm text-rose-300">
          Weather data is unavailable right now: {error}. Showing the last
          known state if one exists.
        </div>
        
      )}
            {dataset && status === 'stale' && (
        <div className="border-b border-amber-600/50 bg-amber-900/30 px-4 py-3 text-center text-sm text-amber-200">
          <strong>Outdated forecast data:</strong>{' '}
          This forecast was issued on{' '}
          {dataset.issuedAt
            ? new Date(dataset.issuedAt).toLocaleString('en-KE', {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'Africa/Nairobi',
              })
            : 'an unknown date'}
          . It is more than 7 days old. Please use caution when interpreting
          these forecasts.
        </div>
      )}
      {geoError && (
        <div className="border-b border-amber-700/50 bg-amber-900/20 px-4 py-2 text-center text-sm text-amber-300">
          County boundary data could not be loaded ({geoError}). Place the
          GeoJSON file at <code>public/data/kenya-counties.geojson</code> to
          enable the map.
        </div>


      )}

      <main className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col gap-3 overflow-hidden p-3 lg:flex-row lg:p-4">
        {/* Left sidebar */}
        <aside className="left-sidebar-scroll flex min-h-0 w-full flex-col gap-3 overflow-y-auto lg:w-72 lg:shrink-0">
          <section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
            <div className="mb-2 flex items-center gap-2">
              <MapPinned className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-white">County</h2>
            </div>
            <CountySearch
              selectedCounty={selectedCounty}
              onSelectCounty={(name) => {
                setSelectedCounty(name);
                setSelectedConstituency(null);
                setSelectedWard(null);
              }}
              disabled={!geojson}
            />
            {selectedCounty && (
              <button
                onClick={() => {
  setSelectedCounty(null);
  setSelectedConstituency(null);
  setSelectedWard(null);
}}
                className="mt-2 w-full text-left text-xs text-slate-400 hover:text-sky-300"
              >
                Clear selection
              </button>
            )}
          </section>
          
<section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
  <div className="mb-2 text-sm font-semibold text-white">
    Constituency
  </div>

  <select
    value={selectedConstituency ?? ''}
    disabled={!selectedCounty}
    onChange={(e) => {
      setSelectedConstituency(e.target.value || null);
      setSelectedWard(null);
    }}
    className="w-full rounded-lg border border-[#1f3a5f] bg-[#0b1f3a] p-2 text-sm text-white disabled:opacity-40"
  >
    <option value="">Select constituency</option>
    {constituencyOptions.map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
</section>

<section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
  <div className="mb-2 text-sm font-semibold text-white">
    Ward
  </div>

  <select
    value={selectedWard ?? ''}
    disabled={!selectedConstituency}
    onChange={(e) => setSelectedWard(e.target.value || null)}
    className="w-full rounded-lg border border-[#1f3a5f] bg-[#0b1f3a] p-2 text-sm text-white disabled:opacity-40"
  >
    <option value="">Select ward</option>
    {wardOptions.map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
</section>


          <section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
            <div className="mb-2 flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-white">
                Weather parameter
              </h2>
            </div>
            <ParameterSelector
              selected={parameter}
              onSelect={setParameter}
              available={availableParams}
            />
            {parameter === 'temperature' && (
  <div className="mt-3">
    <p className="mb-2 text-xs text-slate-400">
      Temperature type
    </p>

    <div className="grid grid-cols-2 gap-2">
      <button
        onClick={() => setTemperatureMode('min')}
        className={`rounded-lg border p-2 text-xs font-medium ${
          temperatureMode === 'min'
            ? 'border-sky-400 bg-sky-500/20 text-sky-300'
            : 'border-[#1f3a5f] text-slate-400'
        }`}
      >
        Minimum
      </button>

      <button
        onClick={() => setTemperatureMode('max')}
        className={`rounded-lg border p-2 text-xs font-medium ${
          temperatureMode === 'max'
            ? 'border-sky-400 bg-sky-500/20 text-sky-300'
            : 'border-[#1f3a5f] text-slate-400'
        }`}
      >
        Maximum
      </button>
    </div>
  </div>
)}
            <p className="mt-2 text-[11px] text-slate-500">
              {PARAMETERS[parameter].description}
            </p>
          </section>
          <WeatherLegend
  parameter={parameter}
  temperatureMode={temperatureMode}
/>

          <ForecastTimeline
            validTimes={validTimes}
            selectedIndex={Math.min(timeIndex, Math.max(0, validTimes.length - 1))}
            onSelectIndex={setTimeIndex}
            issuedAt={dataset?.issuedAt ?? null}
          />
        </aside>

        {/* Center: map */}
        <section className="relative flex-1 overflow-hidden rounded-xl border border-[#1f3a5f] bg-[#122a4a]">
         <div className="flex h-[420px] w-full min-h-[420px] lg:h-full lg:min-h-0">
           
<WeatherMap
  geojson={geojson}
  constituencies={constituencies}
  wards={wards}
  choropleth={choropleth}
  parameter={parameter}
  selectedCounty={selectedCounty}
  selectedConstituency={selectedConstituency}
  selectedWard={selectedWard}
  onSelectCounty={(name) => {
    setSelectedCounty(name);
    setSelectedConstituency(null);
    setSelectedWard(null);
  }}
  onSelectConstituency={(name) => {
    setSelectedConstituency(name);
    setSelectedWard(null);
  }}
  onSelectWard={setSelectedWard}
  loading={loading}
  temperatureMode={temperatureMode}
/>

          </div>
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0b1f3a]/85 px-3 py-1 text-[11px] text-slate-300 shadow-lg backdrop-blur">
            <span className="font-medium text-white">
              {PARAMETERS[parameter].label}
            </span>{' '}
            · {PARAMETERS[parameter].unit} ·{' '}
            <span className="capitalize">{status}</span> data
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="flex min-h-0 w-full flex-col gap-3 overflow-y-auto lg:w-80 lg:shrink-0 lg:pr-1">
          <section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
            <div className="mb-3 flex items-center gap-2">
              <Eye className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-white">
                County forecast
              </h2>
            </div>
            <CountyInfoPanel
              county={selectedCounty}
              parameter={parameter}
              point={point}
              series={series}
              selectedValidAt={selectedValidAt}
            />
          </section>

          <section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
            <div className="mb-2 flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-white">
                {PARAMETERS[parameter].label} — forecast horizon
              </h2>
            </div>
            <ForecastChart
              series={series}
              parameter={parameter}
              selectedValidAt={selectedValidAt}
            />
          </section>

          <section className="rounded-xl border border-[#1f3a5f] bg-[#122a4a] p-3">
            <AlertsPanel
              alerts={alerts}
             onJumpCounty={(c) => {
  setSelectedCounty(c);
  setSelectedConstituency(null);
  setSelectedWard(null);
}}
            />
          </section>
        </aside>
      </main>

      <footer className="border-t border-[#1f3a5f] bg-[#0b1f3a] px-4 py-3 text-center text-[11px] text-slate-500">
      Kenya Weather Explorer — proposed KMD dashboard prototype.
Forecast data is processed from KMD NetCDF files. Forecast issue dates
and freshness warnings are displayed where available. Not an official
KMD product. Boundary data: OpenStreetMap contributors.
      </footer>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <WeatherDataProvider>
      <Dashboard />
    </WeatherDataProvider>
  );
}
