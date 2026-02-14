'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { posterUrl } from '@/lib/tmdb';
import type { MovieCard } from '@/lib/types';

interface SwipeCardProps {
  movie: MovieCard;
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
  isTop: boolean;
  index: number;
}

export function SwipeCard({ movie, onSwipe, isTop, index }: SwipeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(
    x,
    [-200, -100, 0, 100, 200],
    [0.5, 0.8, 1, 0.8, 0.5]
  );

  // Overlay indicators
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);
  const superOpacity = useTransform(y, [-100, 0], [1, 0]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset } = info;
    if (offset.y < -100) {
      onSwipe('up');
    } else if (offset.x > 100) {
      onSwipe('right');
    } else if (offset.x < -100) {
      onSwipe('left');
    }
  };

  const scale = 1 - index * 0.05;
  const yOffset = index * 8;

  return (
    <motion.div
      className="absolute w-full aspect-[2/3] cursor-grab active:cursor-grabbing"
      style={{
        x: isTop ? x : 0,
        y: isTop ? y : yOffset,
        rotate: isTop ? rotate : 0,
        opacity: isTop ? opacity : 1 - index * 0.15,
        scale,
        zIndex: 3 - index,
      }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={isTop ? handleDragEnd : undefined}
      exit={{
        x: 0,
        opacity: 0,
        transition: { duration: 0.3 },
      }}
    >
      <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
        {/* Poster */}
        <img
          src={posterUrl(movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover"
          draggable={false}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Movie info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
          <h3 className="text-xl font-bold text-white leading-tight">{movie.title}</h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-300">
              {movie.release_date?.split('-')[0]}
            </span>
            {movie.rt_score !== null && (
              <span className="text-sm px-2 py-0.5 rounded-full bg-red-600/80 text-white">
                {movie.rt_score}% RT
              </span>
            )}
            <span className="text-sm text-yellow-400">
              {movie.vote_average.toFixed(1)} TMDB
            </span>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {movie.genres.slice(0, 3).map((g) => (
              <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-zinc-700/80 text-zinc-300">
                {g}
              </span>
            ))}
          </div>
          {movie.cast?.length > 0 && (
            <p className="text-xs text-zinc-300">
              {movie.cast.slice(0, 3).join(', ')}
            </p>
          )}
          <p
            className={`text-xs text-zinc-400 ${expanded ? '' : 'line-clamp-2'} cursor-pointer`}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {movie.overview}
          </p>
        </div>

        {/* Swipe indicators */}
        {isTop && (
          <>
            <motion.div
              className="absolute top-8 right-6 px-4 py-2 border-4 border-green-500 rounded-lg"
              style={{ opacity: likeOpacity }}
            >
              <span className="text-2xl font-bold text-green-500">LIKE</span>
            </motion.div>
            <motion.div
              className="absolute top-8 left-6 px-4 py-2 border-4 border-red-500 rounded-lg"
              style={{ opacity: nopeOpacity }}
            >
              <span className="text-2xl font-bold text-red-500">NOPE</span>
            </motion.div>
            <motion.div
              className="absolute top-8 left-1/2 -translate-x-1/2 px-4 py-2 border-4 border-blue-500 rounded-lg"
              style={{ opacity: superOpacity }}
            >
              <span className="text-2xl font-bold text-blue-500">SUPER</span>
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
