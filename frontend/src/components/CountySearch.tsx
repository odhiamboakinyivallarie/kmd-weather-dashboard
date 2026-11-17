import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { COUNTY_NAMES } from '@/data/simulatedAdapter';

interface CountySearchProps {
  selectedCounty: string | null;
  onSelectCounty: (name: string | null) => void;
  disabled?: boolean;
}

/**
 * Searchable county dropdown. Keyboard accessible: arrow keys, enter,
 * escape. Shows the full list of 47 counties and filters as you type.
 */
export function CountySearch({
  selectedCounty,
  onSelectCounty,
  disabled,
}: CountySearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const filtered = query
    ? COUNTY_NAMES.filter((c) =>
        c.toLowerCase().includes(query.toLowerCase())
      )
    : COUNTY_NAMES;

  useEffect(() => {
    if (!open) {
      setQuery('');
      setHighlight(0);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const pick = (name: string) => {
    onSelectCounty(name);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#1f3a5f] bg-[#122a4a] px-3 py-2.5 text-left text-sm text-slate-100 transition hover:border-sky-600 disabled:opacity-50"
      >
        <span className={selectedCounty ? '' : 'text-slate-400'}>
          {selectedCounty ?? 'Select a county…'}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-[1100] mt-1.5 overflow-hidden rounded-lg border border-[#1f3a5f] bg-[#0b1f3a] shadow-2xl">
          <div className="flex items-center gap-2 border-b border-[#1f3a5f] px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setHighlight((h) => Math.min(h + 1, filtered.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setHighlight((h) => Math.max(h - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  if (filtered[highlight]) pick(filtered[highlight]);
                } else if (e.key === 'Escape') {
                  setOpen(false);
                }
              }}
              placeholder="Search counties…"
              className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-500">No counties found.</p>
            ) : (
              filtered.map((name, i) => (
                <button
                  key={name}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => pick(name)}
                  className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition ${
                    i === highlight
                      ? 'bg-[#1b3559] text-white'
                      : 'text-slate-200 hover:bg-[#122a4a]'
                  }`}
                >
                  {name}
                  {name === selectedCounty && (
                    <Check className="h-4 w-4 text-sky-400" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
