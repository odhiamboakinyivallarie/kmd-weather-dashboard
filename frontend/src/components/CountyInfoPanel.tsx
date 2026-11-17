import { MapPin, TrendingUp, AlertCircle, Radio } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  CartesianGrid,
} from 'recharts';
import type { ForecastPoint, WeatherParameter } from '@/types/weather';
import { PARAMETERS } from '@/data/parameters';
import { formatDateTime, formatValue, formatTime } from '@/utils/format';

interface CountyInfoPanelProps {
  county: string | null;
  parameter: WeatherParameter;
  point: ForecastPoint | null;
  series: ForecastPoint[];
  selectedValidAt: string | null;
}

export function CountyInfoPanel({
  county,
  parameter,
  point,
  series,
  selectedValidAt,
}: CountyInfoPanelProps) {
  const def = PARAMETERS[parameter];

  if (!county) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#1f3a5f] bg-[#0b1f3a]/50 p-6 text-center">
        <MapPin className="h-6 w-6 text-slate-500" />
        <p className="text-sm text-slate-400">
          Click a county on the map or choose one from the dropdown to see its
          forecast.
        </p>
      </div>
    );
  }

  const chartData = series.map((p) => ({
    time: formatTime(p.validAt),
    full: p.validAt,
    value: p.value,
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-sky-400" />
        <h3 className="text-base font-semibold text-white">{county}</h3>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-[#0b1f3a] p-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            {def.label}
          </p>
          <p className="text-xl font-bold text-white">
            {point ? formatValue(point.value, def.unit) : '—'}
          </p>
        </div>
        <div className="rounded-lg bg-[#0b1f3a] p-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            Valid time
          </p>
          <p className="text-sm font-medium text-slate-200">
            {formatDateTime(point?.validAt ?? selectedValidAt)}
          </p>
        </div>
      </div>

      <div className="space-y-1 rounded-lg bg-[#0b1f3a] p-3 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-500">Parameter</span>
          <span className="text-slate-200">{def.label}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Units</span>
          <span className="text-slate-200">{def.unit}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Data source</span>
          <span className="text-slate-200">{point?.source ?? '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Status</span>
          <span className="capitalize text-amber-400">
            {point?.status ?? '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Issued</span>
          <span className="text-slate-200">
            {formatDateTime(point?.issuedAt ?? null)}
          </span>
        </div>
      </div>

      {/* Trend chart */}
      <div className="rounded-lg bg-[#0b1f3a] p-3">
        <div className="mb-2 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-sky-400" />
          <h4 className="text-sm font-medium text-slate-200">
            {def.label} trend
          </h4>
        </div>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={160}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid stroke="#1f3a5f" strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fill: '#64748b', fontSize: 10 }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10 }}
                width={40}
                unit={def.unit === '%' ? '%' : ''}
              />
              <Tooltip
                contentStyle={{
                  background: '#0b1f3a',
                  border: '1px solid #1f3a5f',
                  borderRadius: 8,
                  fontSize: 12,
                  color: '#e2e8f0',
                }}
                labelFormatter={(l) => formatDateTime(chartData.find((d) => d.time === l)?.full ?? null)}
                formatter={(v: number) => [formatValue(v, def.unit), def.label]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#38bdf8"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#38bdf8' }}
              />
              {point && (
                <ReferenceDot
                  x={formatTime(point.validAt)}
                  y={point.value}
                  r={5}
                  fill="#facc15"
                  stroke="#0b1f3a"
                  strokeWidth={2}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex items-center gap-2 py-4 text-xs text-slate-500">
            <AlertCircle className="h-4 w-4" />
            Not enough time-series data for a trend chart.
          </p>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <Radio className="h-3 w-3" />
       Data is processed from a KMD 24-hour forecast file. Freshness and validity have not yet been verified.
      </p>
    </div>
  );
}
