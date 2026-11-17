
import { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateTime } from '@/utils/format';

interface ForecastTimelineProps {
  validTimes: string[];
  selectedIndex: number;
  onSelectIndex: (i: number) => void;
  issuedAt: string | null;
}

function getDateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function getDayLabel(date: Date) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
  });
}

export function ForecastTimeline({
  validTimes,
  selectedIndex,
  onSelectIndex,
  issuedAt,
}: ForecastTimelineProps) {
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const days = useMemo(() => {
    const groups = new Map<string, { date: Date; indices: number[] }>();

    validTimes.forEach((time, index) => {
      const date = new Date(time);
      if (Number.isNaN(date.getTime())) return;

      const key = getDateKey(date);
      const group = groups.get(key);

      if (group) {
        group.indices.push(index);
      } else {
        groups.set(key, { date, indices: [index] });
      }
    });

    return Array.from(groups.values());
  }, [validTimes]);

  const current = validTimes[selectedIndex];
  const currentDate = current ? new Date(current) : null;

  const selectedDay = days.find(
    (day) =>
      currentDate &&
      getDateKey(day.date) === getDateKey(currentDate)
  ) ?? days[0];

  useEffect(() => {
    if (playing && validTimes.length > 0) {
      timerRef.current = setInterval(() => {
        onSelectIndex((selectedIndex + 1) % validTimes.length);
      }, 1200);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, selectedIndex, validTimes.length, onSelectIndex]);

  if (validTimes.length === 0 || !selectedDay) {
    return (
      <div className="rounded-lg border border-[#1f3a5f] bg-[#122a4a] p-4 text-sm text-slate-400">
        No forecast times available.
      </div>
    );
  }

  const step = (direction: -1 | 1) => {
    const next =
      (selectedIndex + direction + validTimes.length) %
      validTimes.length;
    onSelectIndex(next);
  };

  return (
    <div className="rounded-lg border border-[#1f3a5f] bg-[#122a4a] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-400">
            Selected forecast
          </p>
          <p className="text-sm font-semibold text-white">
            {formatDateTime(current)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[11px] uppercase tracking-wide text-slate-400">
            Forecast issued
          </p>
          <p className="text-xs text-slate-300">
            {formatDateTime(issuedAt)}
          </p>
        </div>
      </div>

      <p className="mb-2 text-xs font-medium text-slate-300">
        Choose a day
      </p>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {days.map((day) => {
          const active =
            getDateKey(day.date) === getDateKey(selectedDay.date);

          return (
            <button
              key={getDateKey(day.date)}
              onClick={() => onSelectIndex(day.indices[0])}
              className={`min-w-[68px] rounded-lg border px-3 py-2 text-center transition ${
                active
                  ? 'border-sky-400 bg-sky-600 text-white'
                  : 'border-[#29415e] bg-[#0b1f3a] text-slate-300 hover:bg-[#1b3559]'
              }`}
            >
              <span className="block text-xs font-semibold">
                {getDayLabel(day.date)}
              </span>
              <span className="mt-1 block text-xs">
                {day.date.toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-2 text-xs font-medium text-slate-300">
        Available forecast times
      </p>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
        {selectedDay.indices.map((index) => {
          const date = new Date(validTimes[index]);
          const active = index === selectedIndex;

          return (
            <button
              key={`${validTimes[index]}-${index}`}
              onClick={() => onSelectIndex(index)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition ${
                active
                  ? 'border-sky-400 bg-sky-600 font-semibold text-white'
                  : 'border-[#29415e] bg-[#0b1f3a] text-slate-300 hover:bg-[#1b3559]'
              }`}
            >
              {date.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })}
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <button
          onClick={() => step(-1)}
          disabled={validTimes.length <= 1}
          aria-label="Previous forecast time"
          className="rounded-lg border border-[#1f3a5f] bg-[#0b1f3a] p-2 text-slate-200 hover:bg-[#1b3559] disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          onClick={() => setPlaying((value) => !value)}
          className="flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-500"
        >
          {playing ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Play
            </>
          )}
        </button>

        <button
          onClick={() => step(1)}
          disabled={validTimes.length <= 1}
          aria-label="Next forecast time"
          className="rounded-lg border border-[#1f3a5f] bg-[#0b1f3a] p-2 text-slate-200 hover:bg-[#1b3559] disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="ml-auto text-xs text-slate-400">
          {selectedIndex + 1} of {validTimes.length}
        </span>
      </div>

      <input
        type="range"
        className="timeline-slider w-full"
        min={0}
        max={validTimes.length - 1}
        value={selectedIndex}
        onChange={(event) => onSelectIndex(Number(event.target.value))}
        aria-label="Forecast time slider"
      />
    </div>
  );
}
