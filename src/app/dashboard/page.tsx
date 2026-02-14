'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { PairingCard } from '@/components/pairing/PairingCard';
import { CreatePairingModal } from '@/components/pairing/CreatePairingModal';
import { JoinPairingModal } from '@/components/pairing/JoinPairingModal';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { PairingWithPartner } from '@/lib/types';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [pairings, setPairings] = useState<PairingWithPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const fetchPairings = useCallback(async () => {
    try {
      const res = await fetch('/api/pairings');
      if (res.ok) {
        const data = await res.json();
        setPairings(data.pairings);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) fetchPairings();
  }, [authLoading, user, fetchPairings]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <Header />
        <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Your Pairings</h2>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowJoin(true)}>
              Join
            </Button>
            <Button size="sm" onClick={() => setShowCreate(true)}>
              Create
            </Button>
          </div>
        </div>

        {pairings.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-zinc-400">No pairings yet</p>
            <p className="text-sm text-zinc-500">
              Create a pairing and share the code with your movie buddy, or join one with a code.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pairings.map((p) => (
              <PairingCard key={p.id} pairing={p} />
            ))}
          </div>
        )}
      </main>

      <BottomNav />

      <CreatePairingModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={fetchPairings}
      />
      <JoinPairingModal
        open={showJoin}
        onClose={() => setShowJoin(false)}
        onJoined={fetchPairings}
      />
    </div>
  );
}
