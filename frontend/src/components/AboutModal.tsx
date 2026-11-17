import { X, Info, CheckCircle2, XCircle } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#1f3a5f] bg-[#0b1f3a] p-6 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-sky-400" />
            <h2 className="text-lg font-semibold text-white">
              About this dashboard
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#122a4a] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-300">
          <p>
            <strong className="text-white">Kenya Weather Explorer</strong> is a
            working prototype of a proposed weather monitoring dashboard for
            the Kenya Meteorological Department (KMD). It is not officially
            affiliated with KMD.
          </p>

          <div>
            <h3 className="mb-1.5 font-medium text-slate-100">
              What it can do
            </h3>
            <ul className="space-y-1">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                Explore an interactive map of all 47 Kenyan counties.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                Display county-level rainfall and temperature data from the connected backend.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                Select available weather parameters.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                View data-source and freshness information.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                Refresh data from the backend.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-1.5 font-medium text-slate-100">
              What it cannot do
            </h3>
            <ul className="space-y-1">
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                Verify the actual forecast issue time and validity.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                Display wind speed and humidity from the connected data source.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                Provide official KMD weather alerts.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                Display meaningful forecast trends without multiple time steps.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                Guarantee values for all 47 counties; seven counties currently have no available values.
              </li>
            </ul>
          </div>

          <p className="text-xs text-slate-400">
           This dashboard currently retrieves weather forecast data from a KMD forecast file through a FastAPI backend. The backend processes weather grid data and generates county-level summaries for display.

The system is a working prototype. Forecast update times, validity periods and some data measurements are still being verified. Additional features, including ward-level forecasts, multi-day forecasts and official weather alerts, are under development.

          </p>
        </div>
      </div>
    </div>
  );
}
