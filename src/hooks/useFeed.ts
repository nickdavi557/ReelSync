'use client';

import { useState, useCallback, useEffect } from 'react';
import { PREFETCH_THRESHOLD } from '@/lib/constants';
import type { MovieCard, FilterOptions } from '@/lib/types';

export function useFeed(pairingId: string, filters?: FilterOptions) {
  const [movies, setMovies] = useState<MovieCard[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);

  const fetchMovies = useCallback(
    async (pageNum: number) => {
      const params = new URLSearchParams({
        pairingId,
        page: String(pageNum),
      });
      if (filters?.genres?.length) params.set('genres', filters.genres.join(','));
      if (filters?.min_rt_score) params.set('minRtScore', String(filters.min_rt_score));
      if (filters?.min_year) params.set('minYear', String(filters.min_year));
      if (filters?.max_year) params.set('maxYear', String(filters.max_year));

      const res = await fetch(`/api/movies/feed?${params}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.movies || [];
    },
    [pairingId, filters]
  );

  const loadInitial = useCallback(async () => {
    setLoading(true);
    const initial = await fetchMovies(1);
    setMovies(initial);
    setPage(1);
    setHasMore(initial.length > 0);
    setLoading(false);
  }, [fetchMovies]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const removeTopCard = useCallback(() => {
    setMovies((prev) => {
      const next = prev.slice(1);
      // Prefetch when running low
      if (next.length <= PREFETCH_THRESHOLD && hasMore) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchMovies(nextPage).then((more) => {
          if (more.length === 0) setHasMore(false);
          setMovies((current) => [...current, ...more]);
        });
      }
      return next;
    });
  }, [page, hasMore, fetchMovies]);

  const addCardBack = useCallback((movie: MovieCard) => {
    setMovies((prev) => [movie, ...prev]);
  }, []);

  return { movies, loading, removeTopCard, addCardBack, reload: loadInitial };
}
