'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { GENRE_MAP } from '@/lib/types';
import type { FilterOptions } from '@/lib/types';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onUpdate: (updates: Partial<FilterOptions>) => void;
  onReset: () => void;
  onApply: () => void;
}

const GENRES = Object.entries(GENRE_MAP).map(([id, name]) => ({
  id: parseInt(id, 10),
  name,
}));

export function FilterDrawer({ open, onClose, filters, onUpdate, onReset, onApply }: FilterDrawerProps) {
  const toggleGenre = (id: number) => {
    const current = filters.genres || [];
    if (current.includes(id)) {
      onUpdate({ genres: current.filter((g) => g !== id) });
    } else {
      onUpdate({ genres: [...current, id] });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 border-t border-zinc-800 rounded-t-2xl max-h-[70vh] overflow-y-auto"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="p-4 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Filters</h3>
                <button onClick={onClose} className="text-zinc-400 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Genres */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Genres</label>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((g) => {
                    const selected = filters.genres?.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        onClick={() => toggleGenre(g.id)}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RT Score */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">
                  Min Rotten Tomatoes Score: {filters.min_rt_score || 0}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={filters.min_rt_score || 0}
                  onChange={(e) => onUpdate({ min_rt_score: parseInt(e.target.value, 10) || null })}
                  className="w-full accent-indigo-600"
                />
              </div>

              {/* Year Range */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-zinc-300">From Year</label>
                  <input
                    type="number"
                    min={1900}
                    max={2026}
                    value={filters.min_year || ''}
                    onChange={(e) => onUpdate({ min_year: parseInt(e.target.value, 10) || null })}
                    placeholder="Any"
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-zinc-300">To Year</label>
                  <input
                    type="number"
                    min={1900}
                    max={2026}
                    value={filters.max_year || ''}
                    onChange={(e) => onUpdate({ max_year: parseInt(e.target.value, 10) || null })}
                    placeholder="Any"
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={onReset}>
                  Reset
                </Button>
                <Button className="flex-1" onClick={onApply}>
                  Apply
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
