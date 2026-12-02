
import {
  X,
  Info,
  AlertCircle,
  Map,
  CloudRain,
  Thermometer,
  ChartLine,
  BellRing,
  Database,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

const FEATURES = [
  {
    icon: Map,
    title: 'Interactive Kenya map',
    description:
      'Explore all 47 counties and view geographical weather information.',
  },
  {
    icon: CloudRain,
    title: 'Rainfall monitoring',
    description:
      'Explore rainfall information through county-level weather summaries.',
  },
  {
    icon: Thermometer,
    title: 'Temperature monitoring',
    description:
      'View available temperature measurements across different counties.',
  },
  {
    icon: ChartLine,
    title: 'Weather visualisation',
    description:
      'Explore weather patterns through charts, parameter selection and forecast timelines.',
  },
  {
    icon: BellRing,
    title: 'Weather alerts',
    description:
      'The dashboard can display alerts when a verified alert data source is connected.',
  },
  {
    icon: RefreshCw,
    title: 'Data updates',
    description:
      'Refresh the dashboard to retrieve available information from the backend.',
  },
];

export function AboutModal({ open, onClose }: AboutModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1f3a5f] bg-[#081a30] shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative overflow-hidden border-b border-[#1f3a5f] bg-gradient-to-br from-[#102d50] to-[#0b1f3a] p-6 sm:p-8">
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                <Info className="h-3.5 w-3.5" />
                About the project
              </div>

              <h2
                id="about-title"
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                KMD Weather Dashboard
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                Exploring weather conditions across Kenya through
                interactive maps, forecast data and visual analytics.
              </p>
            </div>

            <button
              onClick={onClose}
              aria-label="Close about dialog"
              className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-2">
            <span className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">
              Working prototype
            </span>
            <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2.5 py-1 text-[10px] font-medium text-sky-300">
              Real forecast data
            </span>
            <span className="rounded-md border border-slate-500/30 bg-slate-500/10 px-2.5 py-1 text-[10px] font-medium text-slate-300">
              Kenya
            </span>
          </div>
        </div>

        <div className="space-y-7 p-5 sm:p-8">
          {/* Overview */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-white">
              Project overview
            </h3>

            <p className="text-sm leading-7 text-slate-400">
              The KMD Weather Dashboard is a weather visualisation
              prototype designed to make geographical weather information
              easier to explore and understand. It uses forecast data
              processed through a Python FastAPI backend and presents
              county-level information through an interactive React
              interface.
            </p>

            <p className="mt-2 text-sm leading-7 text-slate-400">
              The project aims to provide a more accessible way of
              exploring weather conditions across Kenya through
              geographical visualisation, data summaries and
              informational weather data.
            </p>
          </section>

          {/* Features */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Dashboard features
              </h3>

              <span className="text-[10px] text-slate-500">
                What you can explore
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-[#1f3a5f] bg-[#0b1f3a]/80 p-4 transition hover:border-sky-500/40 hover:bg-[#102847]"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-sky-400/10">
                      <Icon className="h-5 w-5 text-sky-400" />
                    </div>

                    <h4 className="text-xs font-semibold text-slate-100">
                      {feature.title}
                    </h4>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Data information */}
          <section className="rounded-xl border border-[#1f3a5f] bg-[#0b1f3a]/70 p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Database className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-white">
                Weather data and processing
              </h3>
            </div>

            <p className="text-xs leading-6 text-slate-400">
              The dashboard retrieves weather forecast data from KMD
              forecast files shared with the project. The backend
              processes meteorological grid data, associates available
              data with geographical areas and generates county-level
              summaries for the frontend.
            </p>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />

              <p className="text-[11px] leading-relaxed text-emerald-200/80">
                The dashboard uses real forecast data. Forecast issue
                dates and data freshness are provided by the backend.
                Always check the displayed issue date before interpreting
                the forecast.
              </p>
            </div>
          </section>

          {/* Limitations */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">
                Current capabilities and limitations
              </h3>
            </div>

            <ul className="space-y-3">
              {[
                'Forecast information may become outdated if newer KMD files are not supplied.',
                'The availability of weather parameters such as wind speed and humidity depends on the supplied data.',
                'Some counties may not have available values in the current dataset.',
                'Meaningful forecast trends require multiple available forecast time steps.',
                'Weather alerts are not currently retrieved from a verified official alert endpoint.',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-400"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/80" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Disclaimer */}
          <div className="border-t border-[#1f3a5f] pt-4">
            <p className="text-[11px] leading-relaxed text-slate-500">
              This is a working project prototype developed for
              demonstration and exploration purposes. It is not an
              official KMD publication or an officially affiliated
              KMD service. Information displayed should not replace
              official meteorological forecasts, warnings or advisories.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#1f3a5f] bg-[#061629] px-5 py-3 sm:px-8">
          <span className="text-[10px] text-slate-500">
            Kenya Weather Monitoring Project
          </span>

          <button
            onClick={onClose}
            className="rounded-lg bg-sky-500/10 px-4 py-2 text-xs font-medium text-sky-300 transition hover:bg-sky-500/20"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
