import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { WeatherAlert } from '@/types/weather';
import { PARAMETERS } from '@/data/parameters';

interface AlertsPanelProps {
  alerts: WeatherAlert[];
  onJumpCounty: (county: string) => void;
}

const SEVERITY_STYLES: Record<
  WeatherAlert['severity'],
  { color: string; border: string; label: string }
> = {
  info: { color: 'text-sky-400', border: 'border-sky-600/40', label: 'Info' },
  advisory: {
    color: 'text-amber-400',
    border: 'border-amber-600/40',
    label: 'Advisory',
  },
  watch: {
    color: 'text-orange-400',
    border: 'border-orange-600/40',
    label: 'Watch',
  },
  warning: {
    color: 'text-rose-400',
    border: 'border-rose-600/40',
    label: 'Warning',
  },
};

export function AlertsPanel({ alerts, onJumpCounty }: AlertsPanelProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-amber-400" />
        <h3 className="text-sm font-semibold text-white">Weather Alerts</h3>
        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
          {alerts.length} active
        </span>
      </div>

      <div className="flex items-start gap-1.5 rounded-lg border border-amber-600/30 bg-amber-500/5 p-2.5 text-[11px] text-amber-200/90">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Alerts shown here are simulated for demonstration. They are not
          official KMD weather warnings. Official wording, severity thresholds,
          and public alerts must be approved by qualified meteorological staff.
        </span>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#1f3a5f] bg-[#0b1f3a]/50 p-4 text-center text-sm text-slate-400">
          No active alerts in the current dataset.
        </div>
      ) : (
        <div className="space-y-1.5">
          {alerts.slice(0, 12).map((a) => {
            const s = SEVERITY_STYLES[a.severity];
            const isOpen = expanded === a.id;
            const def = PARAMETERS[a.parameter];
            return (
              <div
                key={a.id}
                className={`rounded-lg border ${s.border} bg-[#0b1f3a] p-2.5`}
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                  className="flex w-full items-center gap-2 text-left"
                >
                  <AlertTriangle className={`h-4 w-4 shrink-0 ${s.color}`} />
                  <span className="flex-1 text-xs font-medium text-white">
                    {a.title}
                  </span>
                  <span className={`text-[10px] font-medium ${s.color}`}>
                    {s.label}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-2 space-y-1.5 pl-6 text-xs text-slate-300 animate-fade-in">
                    <p>{a.detail}</p>
                    <p className="text-slate-500">
                      County: {a.county} · Parameter: {def.label}
                    </p>
                    <button
                      onClick={() => onJumpCounty(a.county)}
                      className="text-xs font-medium text-sky-400 hover:underline"
                    >
                      View {a.county} on map →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
