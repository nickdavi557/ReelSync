'use client';

import { use, useEffect, useCallback, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { SwipeDeck } from '@/components/swipe/SwipeDeck';
import { SwipeButtons } from '@/components/swipe/SwipeButtons';
import { MatchOverlay } from '@/components/swipe/MatchOverlay';
import { FilterDrawer } from '@/components/filters/FilterDrawer';
import { useSwipe } from '@/hooks/useSwipe';
import { useFeed } from '@/hooks/useFeed';
import { useFilters } from '@/hooks/useFilters';
import { useRealtime } from '@/providers/RealtimeProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import type { MovieCard, MatchStrength } from '@/lib/types';

export default function PairingPage({ params }: { params: Promise<{ pairingId: string }> }) {
  const { pairingId } = use(params);
  const { filters, updateFilters, resetFilters, drawerOpen, openDrawer, closeDrawer } = useFilters();
  const { movies, loading, removeTopCard, addCardBack, reload } = useFeed(pairingId, filters);
  const { recordSwipe, undoLastSwipe, matchedMovie, matchStrength, dismissMatch } = useSwipe(pairingId);
  const { subscribeToMatches } = useRealtime();

  // Realtime match from partner
  const [realtimeMatch, setRealtimeMatch] = useState<{ movie: MovieCard; strength: MatchStrength } | null>(null);

  useEffect(() => {
    const unsub = subscribeToMatches(pairingId, async (payload) => {
      const tmdbId = payload.tmdb_id as number;
      const strength = payload.match_strength as MatchStrength;

      // Only show if it wasn't triggered by our own swipe (matchedMovie is already showing)
      if (!matchedMovie) {
        try {
          const res = await fetch(`/api/movies/${tmdbId}`);
          if (res.ok) {
            const data = await res.json();
            setRealtimeMatch({ movie: data.movie, strength });
          }
        } catch {
          // silently fail
        }
      }
    });

    return unsub;
  }, [pairingId, subscribeToMatches, matchedMovie]);

  const handleSwipe = useCallback(
    async (movie: MovieCard, direction: 'left' | 'right' | 'up') => {
      removeTopCard();
      await recordSwipe(movie, direction);
    },
    [removeTopCard, recordSwipe]
  );

  const handleButtonSwipe = useCallback(
    (direction: 'left' | 'right' | 'up') => {
      if (movies.length > 0) {
        handleSwipe(movies[0], direction);
      }
    },
    [movies, handleSwipe]
  );

  const handleUndo = useCallback(async () => {
    const movie = await undoLastSwipe();
    if (movie) addCardBack(movie);
  }, [undoLastSwipe, addCardBack]);

  const handleApplyFilters = useCallback(() => {
    closeDrawer();
    reload();
  }, [closeDrawer, reload]);

  if (loading) {
    return (
      <div className="h-[100dvh] bg-zinc-950 flex flex-col">
        <Header />
        <main className="flex-1 max-w-lg mx-auto w-full px-4 py-4">
          <Skeleton className="w-full h-full rounded-2xl" />
        </main>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-zinc-950 flex flex-col overflow-hidden">
      <Header />
      <main className="flex-1 flex flex-col max-w-lg mx-auto w-full px-4 py-2 min-h-0">
        <div className="flex justify-end mb-1 flex-shrink-0">
          <button
            onClick={openDrawer}
            className="text-sm text-zinc-400 hover:text-white flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </button>
        </div>

        <div className="flex-1 min-h-0">
          <SwipeDeck movies={movies} onSwipe={handleSwipe} />
        </div>
        <div className="flex-shrink-0">
          <SwipeButtons
            onSwipe={handleButtonSwipe}
            onUndo={handleUndo}
            disabled={movies.length === 0}
          />
        </div>
      </main>

      <BottomNav pairingId={pairingId} />

      <FilterDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        filters={filters}
        onUpdate={updateFilters}
        onReset={resetFilters}
        onApply={handleApplyFilters}
      />

      <MatchOverlay
        movie={matchedMovie}
        strength={matchStrength}
        onDismiss={dismissMatch}
      />

      {/* Realtime match from partner */}
      {realtimeMatch && (
        <MatchOverlay
          movie={realtimeMatch.movie}
          strength={realtimeMatch.strength}
          onDismiss={() => setRealtimeMatch(null)}
        />
      )}
    </div>
  );
}
