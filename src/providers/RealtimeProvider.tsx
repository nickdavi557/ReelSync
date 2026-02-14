'use client';

import { createContext, useContext, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface RealtimeContextType {
  subscribeToMatches: (
    pairingId: string,
    callback: (payload: Record<string, unknown>) => void
  ) => () => void;
}

const RealtimeContext = createContext<RealtimeContextType | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const channelsRef = useRef<Map<string, RealtimeChannel>>(new Map());

  useEffect(() => {
    return () => {
      channelsRef.current.forEach((ch) => ch.unsubscribe());
      channelsRef.current.clear();
    };
  }, []);

  const subscribeToMatches = (
    pairingId: string,
    callback: (payload: Record<string, unknown>) => void
  ) => {
    const supabase = createClient();
    const channelName = `matches:${pairingId}`;

    // Avoid duplicate subscriptions
    if (channelsRef.current.has(channelName)) {
      channelsRef.current.get(channelName)!.unsubscribe();
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `pairing_id=eq.${pairingId}`,
        },
        (payload) => callback(payload.new as Record<string, unknown>)
      )
      .subscribe();

    channelsRef.current.set(channelName, channel);

    return () => {
      channel.unsubscribe();
      channelsRef.current.delete(channelName);
    };
  };

  return (
    <RealtimeContext.Provider value={{ subscribeToMatches }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error('useRealtime must be used within RealtimeProvider');
  return ctx;
}
