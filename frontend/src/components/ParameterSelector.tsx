import { CloudRain, Thermometer, Wind, Droplets, Check } from 'lucide-react';
import { PARAMETER_ORDER, PARAMETERS } from '@/data/parameters';
import type { WeatherParameter } from '@/types/weather';

interface ParameterSelectorProps {
  selected: WeatherParameter;
  onSelect: (p: WeatherParameter) => void;
  available: WeatherParameter[];
}

const ICONS: Record<WeatherParameter, typeof CloudRain> = {
  rainfall: CloudRain,
  temperature: Thermometer,
  windSpeed: Wind,
  humidity: Droplets,
};

export function ParameterSelector({
  selected,
  onSelect,
  available,
}: ParameterSelectorProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {PARAMETER_ORDER.map((id) => {
        const def = PARAMETERS[id];
        const isAvailable = available.includes(id);
        const isActive = selected === id;
        const Icon = ICONS[id];
        return (
          <button
            key={id}
            onClick={() => isAvailable && onSelect(id)}
            disabled={!isAvailable}
            title={
              isAvailable
                ? def.description
                : def.unavailableReason ??
                  `${def.label} is not provided by the current data source.`
            }
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                : isAvailable
                ? 'border border-[#1f3a5f] bg-[#122a4a] text-slate-200 hover:border-sky-600 hover:bg-[#1b3559]'
                : 'border border-[#1f3a5f]/50 bg-[#0b1f3a] text-slate-500 opacity-60'
            }`}
          >
            <Icon className="h-4 w-4" />
            {def.label}
            {isActive && <Check className="h-3.5 w-3.5" />}
          </button>
        );
      })}
    </div>
  );
}
