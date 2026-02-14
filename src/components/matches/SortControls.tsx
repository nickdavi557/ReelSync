'use client';

interface SortControlsProps {
  value: string;
  onChange: (sort: string) => void;
}

const SORT_OPTIONS = [
  { value: 'created_at', label: 'Newest' },
  { value: 'match_strength', label: 'Strength' },
  { value: 'title', label: 'A-Z' },
];

export function SortControls({ value, onChange }: SortControlsProps) {
  return (
    <div className="flex gap-2">
      {SORT_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1 rounded-full text-xs transition-colors ${
            value === opt.value
              ? 'bg-indigo-600 text-white'
              : 'bg-zinc-800 text-zinc-400 hover:text-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
