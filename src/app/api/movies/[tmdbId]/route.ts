import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { fetchMovieDetails, fetchMovieCast, toMovieCard } from '@/lib/tmdb';
import { fetchRottenTomatoesScore } from '@/lib/omdb';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ tmdbId: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { tmdbId } = await params;

  try {
    const id = parseInt(tmdbId, 10);
    const movie = await fetchMovieDetails(id);
    const year = movie.release_date?.split('-')[0];
    const [rtScore, cast] = await Promise.all([
      fetchRottenTomatoesScore(movie.title, year),
      fetchMovieCast(id),
    ]);
    const card = toMovieCard(movie, rtScore, cast);

    return NextResponse.json({ movie: card });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch movie' }, { status: 500 });
  }
}
