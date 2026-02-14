'use client';

import { use, useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { MatchedMovieCard } from '@/components/matches/MatchedMovieCard';
import { SortControls } from '@/components/matches/SortControls';
import { Skeleton } from '@/components/ui/Skeleton';
import type { MatchWithMovie } from '@/lib/types';

export default function MatchesPage({ params }: { params: Promise<{ pairingId: string }> }) {
  const { pairingId } = use(params);
  const [matches, setMatches] = useState<MatchWithMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'unwatched' | 'watched'>('unwatched');
  const [sort, setSort] = useState('created_at');

  const fetchMatches = useCallback(async () => {
    const params = new URLSearchParams({
      sort,
      watched: tab === 'watched' ? 'true' : 'false',
    });
    const res = await fetch(`/api/matches/${pairingId}?${params}`);
    if (res.ok) {
      const data = await res.json();
      setMatches(data.matches);
    }
    setLoading(false);
  }, [pairingId, sort, tab]);

  useEffect(() => {
    setLoading(true);
    fetchMatches();
  }, [fetchMatches]);

  const handleToggleWatched = async (matchId: string, watched: boolean) => {
    await fetch(`/api/matches/${pairingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, watched }),
    });
    fetchMatches();
  };

  const handleRemove = async (matchId: string) => {
    await fetch(`/api/matches/${pairingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, remove: true }),
    });
    fetchMatches();
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <h2 className="text-xl font-semibold text-white">Matched Movies</h2>

        {/* Tabs */}
        <div className="flex gap-1 bg-zinc-900 rounded-lg p-1">
          <button
            onClick={() => setTab('unwatched')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              tab === 'unwatched' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
            }`}
          >
            To Watch
          </button>
          <button
            onClick={() => setTab('watched')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              tab === 'watched' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
            }`}
          >
            Watched
          </button>
        </div>

        <SortControls value={sort} onChange={setSort} />

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-400">
              {tab === 'unwatched'
                ? 'No matches yet. Keep swiping!'
                : 'No watched movies yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((m) => (
              <MatchedMovieCard
                key={m.id}
                match={m}
                onToggleWatched={handleToggleWatched}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </main>
      <BottomNav pairingId={pairingId} />
    </div>
  );
}
