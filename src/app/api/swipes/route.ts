import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';
import type { MatchStrength } from '@/lib/types';

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { pairingId, tmdbId, direction } = await request.json();

  if (!pairingId || !tmdbId || !direction) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (!['left', 'right', 'up'].includes(direction)) {
    return NextResponse.json({ error: 'Invalid direction' }, { status: 400 });
  }

  const supabase = createServerClient();

  // Verify user is in pairing
  const { data: pairing } = await supabase
    .from('pairings')
    .select('*')
    .eq('id', pairingId)
    .single();

  if (!pairing || (pairing.user1_id !== auth.userId && pairing.user2_id !== auth.userId)) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  // Record swipe
  const { error: swipeError } = await supabase
    .from('swipes')
    .insert({
      pairing_id: pairingId,
      user_id: auth.userId,
      tmdb_id: tmdbId,
      direction,
    });

  if (swipeError) {
    if (swipeError.code === '23505') {
      return NextResponse.json({ error: 'Already swiped on this movie' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to record swipe' }, { status: 500 });
  }

  // Check for match (only if user swiped right or up)
  let match = null;
  if (direction === 'right' || direction === 'up') {
    const partnerId = pairing.user1_id === auth.userId ? pairing.user2_id : pairing.user1_id;
    if (partnerId) {
      const { data: partnerSwipe } = await supabase
        .from('swipes')
        .select('direction')
        .eq('pairing_id', pairingId)
        .eq('user_id', partnerId)
        .eq('tmdb_id', tmdbId)
        .in('direction', ['right', 'up'])
        .single();

      if (partnerSwipe) {
        // Compute match strength
        const mySuper = direction === 'up';
        const partnerSuper = partnerSwipe.direction === 'up';
        let matchStrength: MatchStrength;

        if (mySuper && partnerSuper) {
          matchStrength = 'both_super';
        } else if (mySuper || partnerSuper) {
          matchStrength = 'one_super';
        } else {
          matchStrength = 'both_interested';
        }

        const { data: newMatch } = await supabase
          .from('matches')
          .insert({
            pairing_id: pairingId,
            tmdb_id: tmdbId,
            match_strength: matchStrength,
          })
          .select()
          .single();

        match = newMatch;
      }
    }
  }

  return NextResponse.json({ success: true, match });
}
