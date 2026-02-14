'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { posterUrl } from '@/lib/tmdb';
import type { MovieCard, MatchStrength } from '@/lib/types';

interface MatchOverlayProps {
  movie: MovieCard | null;
  strength: MatchStrength | null;
  onDismiss: () => void;
}

const strengthLabels: Record<MatchStrength, { text: string; color: string }> = {
  both_super: { text: 'SUPER MATCH!', color: 'text-blue-400' },
  one_super: { text: 'GREAT MATCH!', color: 'text-indigo-400' },
  both_interested: { text: "IT'S A MATCH!", color: 'text-green-400' },
};

export function MatchOverlay({ movie, strength, onDismiss }: MatchOverlayProps) {
  if (!movie || !strength) return null;

  const label = strengthLabels[strength];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onDismiss}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Content */}
        <motion.div
          className="relative flex flex-col items-center space-y-6"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
        >
          <motion.h2
            className={`text-4xl font-extrabold ${label.color}`}
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {label.text}
          </motion.h2>

          <motion.div
            className="w-48 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-4 ring-indigo-500/50"
            initial={{ scale: 0.3, rotateY: 180 }}
            animate={{ scale: 1, rotateY: 0 }}
            transition={{ type: 'spring', damping: 12, stiffness: 150, delay: 0.2 }}
          >
            <img
              src={posterUrl(movie.poster_path)}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.p
            className="text-xl font-semibold text-white text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {movie.title}
          </motion.p>

          <motion.p
            className="text-zinc-400 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            Tap anywhere to continue
          </motion.p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
