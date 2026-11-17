
import { getColorRamp, PARAMETERS } from '@/data/parameters';
import type { WeatherParameter } from '@/types/weather';

interface WeatherLegendProps {
  parameter: WeatherParameter;
  temperatureMode: 'min' | 'max';
}

export function WeatherLegend({
  parameter,
  temperatureMode,
}: WeatherLegendProps) {
  const def = PARAMETERS[parameter];
  const ramp = getColorRamp(parameter, temperatureMode);

  return (
    <div className="rounded-lg border border-[#1f3a5f] bg-[#122a4a] p-3">
      <div className="mb-2 flex items-baseline justify-between">
        <h4 className="text-sm font-semibold text-white">{def.label}</h4>
        <span className="text-xs text-slate-400">Unit: {def.unit}</span>
      </div>

      <p className="mb-3 text-xs text-slate-400">{def.description}</p>

      <div className="grid grid-cols-5 gap-2">
        {ramp.map((level, index) => (
          <div key={index} className="flex flex-col items-center gap-1">
            <div
              className="h-5 w-full rounded"
              style={{ backgroundColor: level.color }}
            />
            <span className="text-xs font-semibold text-white">
              {index + 1}
            </span>
            <span className="text-[9px] text-slate-400">
              {level.value}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-center text-[10px] text-slate-500">
        Levels 1–10 · Visualization classification · Not official KMD warning thresholds
      </p>
    </div>
  );
}
