'use client';

import { AnimatePresence } from 'framer-motion';
import { SwipeCard } from './SwipeCard';
import type { MovieCard } from '@/lib/types';

interface SwipeDeckProps {
  movies: MovieCard[];
  onSwipe: (movie: MovieCard, direction: 'left' | 'right' | 'up') => void;
}

export function SwipeDeck({ movies, onSwipe }: SwipeDeckProps) {
  const visibleCards = movies.slice(0, 3);

  if (movies.length === 0) {
    return (
      <div className="flex items-center justify-center aspect-[2/3] rounded-2xl border-2 border-dashed border-zinc-800">
        <div className="text-center space-y-2 p-6">
          <p className="text-zinc-400 text-lg">No more movies</p>
          <p className="text-zinc-500 text-sm">Check back later for more recommendations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[2/3]">
      <AnimatePresence>
        {visibleCards.map((movie, index) => (
          <SwipeCard
            key={movie.tmdb_id}
            movie={movie}
            isTop={index === 0}
            index={index}
            onSwipe={(dir) => onSwipe(movie, dir)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
