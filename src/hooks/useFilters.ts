'use client';

import { useState, useCallback } from 'react';
import type { FilterOptions } from '@/lib/types';

const DEFAULT_FILTERS: FilterOptions = {
  genres: [],
  min_rt_score: null,
  min_year: null,
  max_year: null,
};

export function useFilters() {
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const updateFilters = useCallback((updates: Partial<FilterOptions>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return {
    filters,
    updateFilters,
    resetFilters,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
  };
}
