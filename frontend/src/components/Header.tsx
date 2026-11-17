import { useState } from 'react';
import {
  CloudSun,
  RefreshCw,
  Info,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';
import { useWeatherData } from '@/context/WeatherDataContext';
import { formatDateTime, formatRelativeAgo } from '@/utils/format';

interface HeaderProps {
  onOpenInfo: () => void;
  onOpenAlerts: () => void;
  alertCount: number;
}

function StatusBadge({
  status,
  stale,
  loading,
}: {
  status: string;
  stale: boolean;
  loading: boolean;
}) {
  let label = 'Simulated';
  let color = 'bg-amber-500';
  let pulse = false;
  if (loading && status !== 'simulated') {
    label = 'Updating…';
    color = 'bg-sky-500';
    pulse = true;
  } else if (status === 'live') {
    label = 'Live';
    color = 'bg-emerald-500';
    pulse = true;
  } else if (status === 'simulated') {
    label = 'Simulated';
    color = 'bg-amber-500';
  } else if (stale || status === 'stale') {
    label = 'Stale';
    color = 'bg-orange-500';
  } else if (status === 'unavailable') {
    label = 'Unavailable';
    color = 'bg-rose-600';
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-white ${color} ${
        pulse ? 'animate-soft-pulse' : ''
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white" />
      {label}
    </span>
  );
}

export function Header({ onOpenInfo, onOpenAlerts, alertCount }: HeaderProps) {
  const { status, stale, loading, lastUpdated, refresh, error } = useWeatherData();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[1000] border-b border-[#1f3a5f] bg-[#0b1f3a]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-400 shadow-lg shadow-sky-500/20">
            <CloudSun className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight text-white lg:text-lg">
              Kenya Weather Explorer
            </h1>
            <p className="text-[11px] leading-tight text-slate-400">
             KMD weather monitoring dashboard — working prototype 
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="flex items-center gap-2">
            <StatusBadge status={status} stale={stale} loading={loading} />
            {error && (
              <span className="text-xs text-rose-400">Last refresh failed</span>
            )}
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-slate-500">
              Last update
            </p>
            <p className="text-xs font-medium text-slate-200">
              {formatDateTime(lastUpdated)}
              <span className="ml-1.5 text-slate-500">
                ({formatRelativeAgo(lastUpdated)})
              </span>
            </p>
          </div>
          <button
            onClick={onOpenAlerts}
            className="relative flex items-center gap-1.5 rounded-lg border border-[#1f3a5f] bg-[#122a4a] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-[#1b3559]"
          >
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Alerts
            {alertCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {alertCount}
              </span>
            )}
          </button>
          <button
            onClick={onOpenInfo}
            className="flex items-center gap-1.5 rounded-lg border border-[#1f3a5f] bg-[#122a4a] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-[#1b3559]"
          >
            <Info className="h-4 w-4 text-sky-400" />
            About
          </button>
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-sky-500 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-lg border border-[#1f3a5f] bg-[#122a4a] p-2 text-slate-200 lg:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-[#1f3a5f] bg-[#0b1f3a] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <StatusBadge status={status} stale={stale} loading={loading} />
              <span className="text-xs text-slate-400">
                {formatRelativeAgo(lastUpdated)}
              </span>
            </div>
            {error && <p className="text-xs text-rose-400">Last refresh failed</p>}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onOpenAlerts();
                  setMenuOpen(false);
                }}
                className="relative flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1f3a5f] bg-[#122a4a] px-3 py-2 text-xs font-medium text-slate-200"
              >
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Alerts
                {alertCount > 0 && (
                  <span className="ml-1 rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                    {alertCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  onOpenInfo();
                  setMenuOpen(false);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1f3a5f] bg-[#122a4a] px-3 py-2 text-xs font-medium text-slate-200"
              >
                <Info className="h-4 w-4 text-sky-400" />
                About
              </button>
              <button
                onClick={refresh}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
