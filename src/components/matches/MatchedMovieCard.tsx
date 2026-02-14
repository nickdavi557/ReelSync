'use client';

import { posterUrl } from '@/lib/tmdb';
import type { MatchWithMovie, MatchStrength } from '@/lib/types';

interface MatchedMovieCardProps {
  match: MatchWithMovie;
  onToggleWatched: (matchId: string, watched: boolean) => void;
  onRemove: (matchId: string) => void;
}

const strengthBadge: Record<MatchStrength, { label: string; color: string }> = {
  both_super: { label: 'SUPER', color: 'bg-blue-600' },
  one_super: { label: 'GREAT', color: 'bg-indigo-600' },
  both_interested: { label: 'MATCH', color: 'bg-green-600' },
};

export function MatchedMovieCard({ match, onToggleWatched, onRemove }: MatchedMovieCardProps) {
  const badge = strengthBadge[match.match_strength];

  return (
    <div className="flex gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3">
      <div className="w-16 h-24 rounded-lg overflow-hidden flex-shrink-0">
        <img
          src={posterUrl(match.movie.poster_path, 'w185')}
          alt={match.movie.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-white truncate">{match.movie.title}</h4>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full text-white flex-shrink-0 ${badge.color}`}>
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span>{match.movie.release_date?.split('-')[0]}</span>
          {match.movie.rt_score !== null && (
            <span className="text-red-400">{match.movie.rt_score}% RT</span>
          )}
          <span className="text-yellow-400">{match.movie.vote_average.toFixed(1)}</span>
        </div>

        <p className="text-xs text-zinc-500 line-clamp-1">{match.movie.genres.join(', ')}</p>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => onToggleWatched(match.id, !match.watched)}
            className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
              match.watched
                ? 'bg-green-600/20 text-green-400'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {match.watched ? 'Watched' : 'Mark watched'}
          </button>
          <button
            onClick={() => onRemove(match.id)}
            className="text-xs text-zinc-600 hover:text-red-400"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
