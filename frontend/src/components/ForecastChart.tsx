import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import type { ForecastPoint, WeatherParameter } from '@/types/weather';
import { PARAMETERS, colorForValue } from '@/data/parameters';
import { formatTime, formatValue, formatDateTime } from '@/utils/format';

interface ForecastChartProps {
  series: ForecastPoint[];
  parameter: WeatherParameter;
  selectedValidAt: string | null;
}

/**
 * Compact chart showing the selected parameter across the full forecast
 * horizon. A vertical reference line marks the currently selected time.
 */
export function ForecastChart({
  series,
  parameter,
  selectedValidAt,
}: ForecastChartProps) {
  const def = PARAMETERS[parameter];

  if (series.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[#1f3a5f] bg-[#0b1f3a]/50 text-sm text-slate-500">
        No forecast data available for this parameter.
      </div>
    );
  }

  const data = series.map((p) => ({
    time: formatTime(p.validAt),
    full: p.validAt,
    value: p.value,
  }));

  const selectedTime = selectedValidAt ? formatTime(selectedValidAt) : null;

  return (
    <div className="rounded-lg bg-[#0b1f3a] p-3">
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colorForValue(parameter, Math.max(...series.map(s=>s.value)))} stopOpacity={0.6} />
              <stop offset="100%" stopColor={colorForValue(parameter, Math.min(...series.map(s=>s.value)))} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1f3a5f" strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tick={{ fill: '#64748b', fontSize: 10 }}
            interval="preserveStartEnd"
            minTickGap={20}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 10 }}
            width={38}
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
            labelFormatter={(l) =>
              formatDateTime(data.find((d) => d.time === l)?.full ?? null)
            }
            formatter={(v: number) => [formatValue(v, def.unit), def.label]}
          />
          {selectedTime && (
            <ReferenceLine
              x={selectedTime}
              stroke="#facc15"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#chartGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
