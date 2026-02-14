import { createServerClient } from './supabase/server';
import { fetchPopularMovies, discoverMovies, fetchMovieCast, toMovieCard } from './tmdb';
import { fetchRottenTomatoesScore } from './omdb';
import { FEED_BATCH_SIZE, MOVIE_CACHE_TTL_DAYS, POPULAR_RATIO } from './constants';
import type { MovieCard, FilterOptions } from './types';

export async function getMovieFeed(
  pairingId: string,
  userId: string,
  page = 1,
  filters?: FilterOptions
): Promise<MovieCard[]> {
  const supabase = createServerClient();

  // Get already-swiped tmdb_ids for this user in this pairing
  const { data: swipedRows } = await supabase
    .from('swipes')
    .select('tmdb_id')
    .eq('pairing_id', pairingId)
    .eq('user_id', userId);

  const swipedIds = new Set((swipedRows || []).map((s) => s.tmdb_id));

  const popularCount = Math.ceil(FEED_BATCH_SIZE * POPULAR_RATIO);
  const hiddenGemCount = FEED_BATCH_SIZE - popularCount;

  // Fetch popular + hidden gems in parallel
  const [popularMovies, hiddenGems] = await Promise.all([
    fetchPopularMovies(page),
    discoverMovies({
      page: page + 10, // offset to get different movies
      vote_average_gte: 6.5,
      sort_by: 'vote_count.asc',
      ...(filters?.genres?.length && { with_genres: filters.genres.join(',') }),
      ...(filters?.min_year && { primary_release_date_gte: `${filters.min_year}-01-01` }),
      ...(filters?.max_year && { primary_release_date_lte: `${filters.max_year}-12-31` }),
    }),
  ]);

  // Filter out already-swiped and combine
  const filteredPopular = popularMovies
    .filter((m) => !swipedIds.has(m.id) && m.poster_path)
    .slice(0, popularCount);
  const filteredGems = hiddenGems
    .filter((m) => !swipedIds.has(m.id) && m.poster_path)
    .slice(0, hiddenGemCount);

  const allMovies = [...filteredPopular, ...filteredGems];

  // Shuffle
  for (let i = allMovies.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allMovies[i], allMovies[j]] = [allMovies[j], allMovies[i]];
  }

  // Check cache and enrich with RT scores
  const cards: MovieCard[] = [];
  for (const movie of allMovies) {
    const cached = await getCachedMovie(movie.id);
    if (cached) {
      // Apply RT filter if specified
      if (filters?.min_rt_score && (cached.rt_score === null || cached.rt_score < filters.min_rt_score)) {
        continue;
      }
      cards.push(cached);
      continue;
    }

    const year = movie.release_date?.split('-')[0];
    const [rtScore, cast] = await Promise.all([
      fetchRottenTomatoesScore(movie.title, year),
      fetchMovieCast(movie.id),
    ]);
    const card = toMovieCard(movie, rtScore, cast);

    // Apply RT filter
    if (filters?.min_rt_score && (card.rt_score === null || card.rt_score < filters.min_rt_score)) {
      // Still cache it
      await cacheMovie(card);
      continue;
    }

    await cacheMovie(card);
    cards.push(card);
  }

  return cards;
}

async function getCachedMovie(tmdbId: number): Promise<MovieCard | null> {
  const supabase = createServerClient();
  const ttlDate = new Date();
  ttlDate.setDate(ttlDate.getDate() - MOVIE_CACHE_TTL_DAYS);

  const { data } = await supabase
    .from('movie_cache')
    .select('data, cached_at')
    .eq('tmdb_id', tmdbId)
    .single();

  if (!data) return null;
  if (new Date(data.cached_at) < ttlDate) return null;

  return data.data as MovieCard;
}

async function cacheMovie(movie: MovieCard): Promise<void> {
  const supabase = createServerClient();
  await supabase
    .from('movie_cache')
    .upsert({
      tmdb_id: movie.tmdb_id,
      data: movie as unknown as Record<string, unknown>,
      cached_at: new Date().toISOString(),
    }, { onConflict: 'tmdb_id' });
}
