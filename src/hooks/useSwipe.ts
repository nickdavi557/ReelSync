'use client';

import { useState, useCallback } from 'react';
import type { MovieCard, Match, MatchStrength } from '@/lib/types';

interface SwipeResult {
  match: Match | null;
}

export function useSwipe(pairingId: string) {
  const [lastSwipedMovie, setLastSwipedMovie] = useState<MovieCard | null>(null);
  const [matchedMovie, setMatchedMovie] = useState<MovieCard | null>(null);
  const [matchStrength, setMatchStrength] = useState<MatchStrength | null>(null);

  const recordSwipe = useCallback(
    async (movie: MovieCard, direction: 'left' | 'right' | 'up'): Promise<SwipeResult> => {
      setLastSwipedMovie(movie);

      const res = await fetch('/api/swipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pairingId,
          tmdbId: movie.tmdb_id,
          direction,
        }),
      });

      const data = await res.json();

      if (data.match) {
        setMatchedMovie(movie);
        setMatchStrength(data.match.match_strength);
      }

      return { match: data.match || null };
    },
    [pairingId]
  );

  const undoLastSwipe = useCallback(async (): Promise<MovieCard | null> => {
    const res = await fetch('/api/swipes/undo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairingId }),
    });

    if (res.ok) {
      const undone = lastSwipedMovie;
      setLastSwipedMovie(null);
      return undone;
    }
    return null;
  }, [pairingId, lastSwipedMovie]);

  const dismissMatch = useCallback(() => {
    setMatchedMovie(null);
    setMatchStrength(null);
  }, []);

  return {
    recordSwipe,
    undoLastSwipe,
    matchedMovie,
    matchStrength,
    dismissMatch,
  };
}
