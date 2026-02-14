import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';
import { getMovieFeed } from '@/lib/movies';

export async function GET(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = request.nextUrl;
  const pairingId = searchParams.get('pairingId');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const genres = searchParams.get('genres');
  const minRtScore = searchParams.get('minRtScore');
  const minYear = searchParams.get('minYear');
  const maxYear = searchParams.get('maxYear');

  if (!pairingId) {
    return NextResponse.json({ error: 'pairingId is required' }, { status: 400 });
  }

  // Verify user belongs to pairing
  const supabase = createServerClient();
  const { data: pairing } = await supabase
    .from('pairings')
    .select('*')
    .eq('id', pairingId)
    .single();

  if (!pairing || (pairing.user1_id !== auth.userId && pairing.user2_id !== auth.userId)) {
    return NextResponse.json({ error: 'Not authorized for this pairing' }, { status: 403 });
  }

  try {
    const movies = await getMovieFeed(pairingId, auth.userId, page, {
      genres: genres ? genres.split(',').map(Number) : [],
      min_rt_score: minRtScore ? parseInt(minRtScore, 10) : null,
      min_year: minYear ? parseInt(minYear, 10) : null,
      max_year: maxYear ? parseInt(maxYear, 10) : null,
    });

    return NextResponse.json({ movies });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch movie feed' }, { status: 500 });
  }
}
