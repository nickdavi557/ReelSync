import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';
import type { MatchWithMovie, MovieCard } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pairingId: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { pairingId } = await params;
  const supabase = createServerClient();

  // Verify access
  const { data: pairing } = await supabase
    .from('pairings')
    .select('*')
    .eq('id', pairingId)
    .single();

  if (!pairing || (pairing.user1_id !== auth.userId && pairing.user2_id !== auth.userId)) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  const { searchParams } = request.nextUrl;
  const sort = searchParams.get('sort') || 'created_at';
  const watched = searchParams.get('watched');

  let query = supabase
    .from('matches')
    .select('*')
    .eq('pairing_id', pairingId);

  if (watched === 'true') query = query.eq('watched', true);
  if (watched === 'false') query = query.eq('watched', false);

  const ascending = sort === 'title';
  query = query.order(sort === 'title' ? 'created_at' : sort, { ascending });

  const { data: matches, error } = await query;
  if (error) {
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }

  // Enrich with movie data from cache
  const enriched: MatchWithMovie[] = [];
  for (const match of matches || []) {
    const { data: cached } = await supabase
      .from('movie_cache')
      .select('data')
      .eq('tmdb_id', match.tmdb_id)
      .single();

    enriched.push({
      ...match,
      movie: (cached?.data as MovieCard) || {
        tmdb_id: match.tmdb_id,
        title: `Movie #${match.tmdb_id}`,
        overview: '',
        poster_path: null,
        backdrop_path: null,
        release_date: '',
        vote_average: 0,
        genre_ids: [],
        genres: [],
        runtime: null,
        rt_score: null,
        cast: [],
      },
    });
  }

  // Client-side sorting for title
  if (sort === 'title') {
    enriched.sort((a, b) => a.movie.title.localeCompare(b.movie.title));
  }

  return NextResponse.json({ matches: enriched });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ pairingId: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { pairingId } = await params;
  const { matchId, watched, remove } = await request.json();

  const supabase = createServerClient();

  // Verify access
  const { data: pairing } = await supabase
    .from('pairings')
    .select('*')
    .eq('id', pairingId)
    .single();

  if (!pairing || (pairing.user1_id !== auth.userId && pairing.user2_id !== auth.userId)) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  if (remove) {
    await supabase.from('matches').delete().eq('id', matchId);
    return NextResponse.json({ success: true });
  }

  if (typeof watched === 'boolean') {
    await supabase.from('matches').update({ watched }).eq('id', matchId);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
}
